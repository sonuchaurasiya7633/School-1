import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { authorizeRoles, hashPassword } from '@/lib/auth';
import User from '@/models/User';
import StudentProfile from '@/models/StudentProfile';
import TeacherProfile from '@/models/TeacherProfile';
import {
  validateEmail,
  validateName,
  validatePassword,
  validatePhone,
  validateRollNumber,
  validateSection,
} from '@/lib/validation';

async function generateNextStudentId(): Promise<string> {
  const existing = await User.find({ role: 'student', userId: /^STD\d+$/i })
    .select('userId')
    .lean();
  let maxNum = 0;
  for (const u of existing) {
    const num = parseInt(String(u.userId).replace(/^STD/i, ''), 10);
    if (!Number.isNaN(num) && num > maxNum) maxNum = num;
  }
  let candidateNum = maxNum + 1;
  let candidate = `STD${String(candidateNum).padStart(3, '0')}`;
  while (await User.exists({ userId: candidate })) {
    candidateNum += 1;
    candidate = `STD${String(candidateNum).padStart(3, '0')}`;
  }
  return candidate;
}

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const auth = authorizeRoles(req, ['admin', 'teacher', 'student']);
    if (!auth.authorized || !auth.user) {
      return NextResponse.json({ success: false, message: auth.message }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const classId = searchParams.get('classId') || '';
    const section = searchParams.get('section') || '';

    // If student, return only their profile
    if (auth.user.role === 'student') {
      const student = await StudentProfile.findOne({ user: auth.user.id })
        .populate('user', '-password')
        .populate('class', 'name grade sections')
        .lean();
      return NextResponse.json({ success: true, students: student ? [student] : [] });
    }

    // If teacher, filter to students in teacher's assigned classes
    let allowedClassIds: any[] = [];
    if (auth.user.role === 'teacher') {
      const teacherProf = await TeacherProfile.findOne({ user: auth.user.id })
        .select('assignedClasses.class')
        .lean();
      if (teacherProf) {
        allowedClassIds = teacherProf.assignedClasses.map((ac) => ac.class);
      }
    }

    let filter: any = {};
    if (auth.user.role === 'teacher') {
      filter.class = { $in: allowedClassIds };
    }
    if (classId) {
      filter.class = classId;
    }
    if (section) {
      filter.section = section;
    }

    let students = await StudentProfile.find(filter)
      .populate('user', '-password')
      .populate('class', 'name grade sections')
      .sort({ rollNumber: 1 })
      .lean();

    if (search) {
      const q = search.toLowerCase();
      students = students.filter(
        (s: any) =>
          s.user?.name?.toLowerCase().includes(q) ||
          s.user?.userId?.toLowerCase().includes(q) ||
          s.rollNumber?.toLowerCase().includes(q) ||
          s.parentName?.toLowerCase().includes(q)
      );
    }

    return NextResponse.json({ success: true, students });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const auth = authorizeRoles(req, ['admin']);
    if (!auth.authorized) {
      return NextResponse.json({ success: false, message: auth.message }, { status: 403 });
    }

    const data = await req.json();
    const {
      name,
      email,
      phone,
      address,
      gender,
      dateOfBirth,
      rollNumber,
      classId,
      section,
      parentName,
      parentPhone,
      bloodGroup,
      password,
    } = data;

    const nameErr = validateName(name, 'Student name');
    if (nameErr) return NextResponse.json({ success: false, message: nameErr }, { status: 400 });

    const emailErr = validateEmail(email);
    if (emailErr) return NextResponse.json({ success: false, message: emailErr }, { status: 400 });

    if (!classId) {
      return NextResponse.json({ success: false, message: 'Class selection is required.' }, { status: 400 });
    }

    const secErr = validateSection(section || 'A');
    if (secErr) return NextResponse.json({ success: false, message: secErr }, { status: 400 });

    const rollErr = validateRollNumber(rollNumber);
    if (rollErr) return NextResponse.json({ success: false, message: rollErr }, { status: 400 });

    const parentNameErr = validateName(parentName, 'Parent / Guardian name');
    if (parentNameErr) return NextResponse.json({ success: false, message: parentNameErr }, { status: 400 });

    const parentPhoneErr = validatePhone(parentPhone, true, 'Parent phone number');
    if (parentPhoneErr) return NextResponse.json({ success: false, message: parentPhoneErr }, { status: 400 });

    const studentPhoneErr = validatePhone(phone, false, 'Student phone number');
    if (studentPhoneErr) return NextResponse.json({ success: false, message: studentPhoneErr }, { status: 400 });

    const passErr = validatePassword(password, true, 'Login password');
    if (passErr) return NextResponse.json({ success: false, message: passErr }, { status: 400 });

    const cleanEmail = email.toLowerCase().trim();
    const cleanSection = (section || 'A').trim().toUpperCase();
    const existingEmail = await User.findOne({ email: cleanEmail });
    if (existingEmail) {
      return NextResponse.json(
        { success: false, message: `A user with email "${cleanEmail}" is already registered.` },
        { status: 400 }
      );
    }

    const cleanRoll = rollNumber.trim();
    const existingRoll = await StudentProfile.findOne({
      class: classId,
      section: cleanSection,
      rollNumber: cleanRoll,
    });
    if (existingRoll) {
      return NextResponse.json(
        {
          success: false,
          message: `Roll number "${cleanRoll}" is already assigned to another student in Section ${cleanSection}.`,
        },
        { status: 400 }
      );
    }

    const userId = await generateNextStudentId();
    const hashedPassword = await hashPassword(password);

    // Create User record
    const newUser = await User.create({
      userId,
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role: 'student',
      phone: (phone || '').trim(),
      address: (address || '').trim(),
      gender: gender || 'Male',
      dateOfBirth: dateOfBirth || '',
      isActive: true,
    });

    // Create Student Profile record
    const profile = await StudentProfile.create({
      user: newUser._id,
      rollNumber: cleanRoll,
      class: classId,
      section: cleanSection,
      parentName: parentName.trim(),
      parentPhone: parentPhone.trim(),
      bloodGroup: (bloodGroup || 'O+').trim(),
    });

    const populated = await StudentProfile.findById(profile._id)
      .populate('user', '-password')
      .populate('class');

    return NextResponse.json({
      success: true,
      message: 'Student created successfully.',
      student: populated,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await connectToDatabase();
    const auth = authorizeRoles(req, ['admin']);
    if (!auth.authorized) {
      return NextResponse.json({ success: false, message: auth.message }, { status: 403 });
    }

    const data = await req.json();
    const { studentId, id, _id, name, email, phone, address, gender, dateOfBirth, rollNumber, classId, section, parentName, parentPhone, bloodGroup, isActive, password } = data;
    const targetStudentId = studentId || id || _id;

    const studentProfile = await StudentProfile.findById(targetStudentId);
    if (!studentProfile) {
      return NextResponse.json({ success: false, message: 'Student profile not found.' }, { status: 404 });
    }

    // Validate fields before updating
    if (name !== undefined) {
      const nameErr = validateName(name, 'Student name');
      if (nameErr) return NextResponse.json({ success: false, message: nameErr }, { status: 400 });
    }
    if (email !== undefined) {
      const emailErr = validateEmail(email);
      if (emailErr) return NextResponse.json({ success: false, message: emailErr }, { status: 400 });
    }
    if (section !== undefined) {
      const secErr = validateSection(section);
      if (secErr) return NextResponse.json({ success: false, message: secErr }, { status: 400 });
    }
    if (rollNumber !== undefined) {
      const rollErr = validateRollNumber(rollNumber);
      if (rollErr) return NextResponse.json({ success: false, message: rollErr }, { status: 400 });
    }
    if (parentName !== undefined) {
      const pNameErr = validateName(parentName, 'Parent / Guardian name');
      if (pNameErr) return NextResponse.json({ success: false, message: pNameErr }, { status: 400 });
    }
    if (parentPhone !== undefined && parentPhone !== '') {
      const pPhoneErr = validatePhone(parentPhone, false, 'Parent phone number');
      if (pPhoneErr) return NextResponse.json({ success: false, message: pPhoneErr }, { status: 400 });
    }
    if (phone !== undefined && phone !== '') {
      const sPhoneErr = validatePhone(phone, false, 'Student phone number');
      if (sPhoneErr) return NextResponse.json({ success: false, message: sPhoneErr }, { status: 400 });
    }
    if (password !== undefined && password !== '') {
      const passErr = validatePassword(password, false, 'New password');
      if (passErr) return NextResponse.json({ success: false, message: passErr }, { status: 400 });
    }

    const user = await User.findById(studentProfile.user);
    if (user && email !== undefined) {
      const cleanEmail = email.toLowerCase().trim();
      const dupUser = await User.findOne({ _id: { $ne: user._id }, email: cleanEmail });
      if (dupUser) {
        return NextResponse.json(
          { success: false, message: `Email "${cleanEmail}" is already used by another user.` },
          { status: 400 }
        );
      }
    }

    const nextClass = classId || studentProfile.class;
    const nextSection = (section || studentProfile.section || 'A').trim().toUpperCase();
    const nextRoll = (rollNumber || studentProfile.rollNumber || '').trim();
    if (rollNumber !== undefined || classId !== undefined || section !== undefined) {
      const dupRoll = await StudentProfile.findOne({
        _id: { $ne: studentProfile._id },
        class: nextClass,
        section: nextSection,
        rollNumber: nextRoll,
      });
      if (dupRoll) {
        return NextResponse.json(
          {
            success: false,
            message: `Roll number "${nextRoll}" is already assigned to another student in Section ${nextSection}.`,
          },
          { status: 400 }
        );
      }
    }

    if (rollNumber !== undefined) studentProfile.rollNumber = nextRoll;
    if (classId) studentProfile.class = classId;
    if (section !== undefined) studentProfile.section = nextSection;
    if (parentName !== undefined) studentProfile.parentName = parentName.trim();
    if (parentPhone !== undefined) studentProfile.parentPhone = parentPhone.trim();
    if (bloodGroup !== undefined) studentProfile.bloodGroup = bloodGroup.trim();
    await studentProfile.save();

    if (user) {
      if (name !== undefined) user.name = name.trim();
      if (email !== undefined) user.email = email.toLowerCase().trim();
      if (phone !== undefined) user.phone = (phone || '').trim();
      if (address !== undefined) user.address = (address || '').trim();
      if (gender) user.gender = gender;
      if (dateOfBirth !== undefined) user.dateOfBirth = dateOfBirth;
      if (isActive !== undefined) user.isActive = isActive;
      if (password && password.length >= 6) {
        user.password = await hashPassword(password);
      }
      await user.save();
    }

    const updated = await StudentProfile.findById(targetStudentId)
      .populate('user', '-password')
      .populate('class');

    return NextResponse.json({
      success: true,
      message: 'Student updated successfully.',
      student: updated,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await connectToDatabase();
    const auth = authorizeRoles(req, ['admin']);
    if (!auth.authorized) {
      return NextResponse.json({ success: false, message: auth.message }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get('id');

    if (!studentId) {
      return NextResponse.json({ success: false, message: 'Student ID required.' }, { status: 400 });
    }

    const studentProfile = await StudentProfile.findById(studentId);
    if (studentProfile) {
      await User.findByIdAndDelete(studentProfile.user);
      await StudentProfile.findByIdAndDelete(studentId);
    }

    return NextResponse.json({ success: true, message: 'Student removed successfully.' });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
