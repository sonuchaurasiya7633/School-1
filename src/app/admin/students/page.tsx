'use client';

import React, { useEffect, useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import {
  GraduationCap,
  Plus,
  Search,
  Filter,
  Eye,
  EyeOff,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  X,
  Phone,
  Mail,
  UserCheck,
  Copy,
  Check,
  Key,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { AvatarUploader } from '@/components/common/AvatarUploader';
import { authFetch } from '@/lib/api';
import {
  validateEmail,
  validateName,
  validatePassword,
  validatePhone,
  validateRollNumber,
  validateSection,
  generateStrongPassword,
} from '@/lib/validation';

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedClass, setSelectedClass] = useState('');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [createdCredentials, setCreatedCredentials] = useState<{
    name: string;
    userId: string;
    email: string;
    password: string;
    isPasswordReset?: boolean;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [showAddPassword, setShowAddPassword] = useState(true);
  const [showEditPassword, setShowEditPassword] = useState(true);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    gender: 'Male',
    dateOfBirth: '',
    rollNumber: '',
    classId: '',
    section: 'A',
    parentName: '',
    parentPhone: '',
    bloodGroup: 'O+',
    password: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [resStudents, resClasses] = await Promise.all([
        authFetch(`/api/admin/students?search=${encodeURIComponent(search)}&classId=${selectedClass}`),
        authFetch('/api/admin/classes'),
      ]);

      const dataStudents = await resStudents.json();
      const dataClasses = await resClasses.json();

      if (dataStudents.success) setStudents(dataStudents.students);
      if (dataClasses.success) setClasses(dataClasses.classes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedClass]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  const validateStudentForm = (isEdit: boolean) => {
    const errors: Record<string, string> = {};
    const nameErr = validateName(formData.name, 'Student name');
    if (nameErr) errors.name = nameErr;

    const emailErr = validateEmail(formData.email);
    if (emailErr) errors.email = emailErr;

    if (!formData.classId) errors.classId = 'Please select a class.';

    const secErr = validateSection(formData.section);
    if (secErr) errors.section = secErr;

    const rollErr = validateRollNumber(formData.rollNumber);
    if (rollErr) errors.rollNumber = rollErr;

    const pNameErr = validateName(formData.parentName, 'Parent / Guardian name');
    if (pNameErr) errors.parentName = pNameErr;

    const pPhoneErr = validatePhone(formData.parentPhone, !isEdit, 'Parent phone number');
    if (pPhoneErr) errors.parentPhone = pPhoneErr;

    const passErr = validatePassword(
      formData.password,
      !isEdit,
      isEdit ? 'New password' : 'Login password'
    );
    if (passErr) errors.password = passErr;

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const openAddModal = () => {
    setFormErrors({});
    setSubmitError('');
    setShowAddPassword(true);
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      gender: 'Male',
      dateOfBirth: '',
      rollNumber: '',
      classId: classes[0]?._id || '',
      section: 'A',
      parentName: '',
      parentPhone: '',
      bloodGroup: 'O+',
      password: '',
    });
    setShowAddModal(true);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!validateStudentForm(false)) return;

    try {
      setSubmitting(true);
      const res = await authFetch('/api/admin/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          section: formData.section.trim().toUpperCase(),
          rollNumber: formData.rollNumber.trim(),
          parentName: formData.parentName.trim(),
          parentPhone: formData.parentPhone.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setShowAddModal(false);
        const createdUser = data.student?.user;
        const savedPassword = formData.password;
        setCreatedCredentials({
          name: createdUser?.name || formData.name.trim(),
          userId: createdUser?.userId || '',
          email: createdUser?.email || formData.email.trim().toLowerCase(),
          password: savedPassword,
          isPasswordReset: false,
        });
        setFormData({
          name: '',
          email: '',
          phone: '',
          address: '',
          gender: 'Male',
          dateOfBirth: '',
          rollNumber: '',
          classId: '',
          section: 'A',
          parentName: '',
          parentPhone: '',
          bloodGroup: 'O+',
          password: '',
        });
        fetchData();
      } else {
        setSubmitError(data.message || 'Error creating student.');
      }
    } catch (err) {
      console.error(err);
      setSubmitError('Network error occurred while enrolling student.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    setSubmitError('');
    if (!validateStudentForm(true)) return;

    try {
      setSubmitting(true);
      const newPassword = formData.password ? formData.password : undefined;
      const res = await authFetch('/api/admin/students', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: selectedStudent._id,
          ...formData,
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          section: formData.section.trim().toUpperCase(),
          rollNumber: formData.rollNumber.trim(),
          parentName: formData.parentName.trim(),
          parentPhone: formData.parentPhone.trim(),
          password: newPassword,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setShowEditModal(false);
        if (newPassword) {
          setCreatedCredentials({
            name: data.student?.user?.name || formData.name.trim(),
            userId: data.student?.user?.userId || selectedStudent.user?.userId || '',
            email: data.student?.user?.email || formData.email.trim().toLowerCase(),
            password: newPassword,
            isPasswordReset: true,
          });
        }
        fetchData();
      } else {
        setSubmitError(data.message || 'Error updating student.');
      }
    } catch (err) {
      console.error(err);
      setSubmitError('Network error occurred while updating student.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this student record?')) return;
    try {
      const res = await authFetch(`/api/admin/students?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleActive = async (student: any) => {
    try {
      await authFetch('/api/admin/students', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: student._id,
          isActive: !student.user.isActive,
        }),
      });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const openEditModal = (student: any) => {
    setFormErrors({});
    setSubmitError('');
    setShowEditPassword(true);
    setSelectedStudent(student);
    setFormData({
      name: student.user.name,
      email: student.user.email,
      phone: student.user.phone || '',
      address: student.user.address || '',
      gender: student.user.gender || 'Male',
      dateOfBirth: student.user.dateOfBirth || '',
      rollNumber: student.rollNumber,
      classId: student.class?._id || '',
      section: student.section,
      parentName: student.parentName,
      parentPhone: student.parentPhone,
      bloodGroup: student.bloodGroup || 'O+',
      password: '',
    });
    setShowEditModal(true);
  };

  const openViewModal = (student: any) => {
    setSelectedStudent(student);
    setShowViewModal(true);
  };

  return (
    <DashboardShell
      title="Student Management"
      subtitle="Register, update, search, and manage student enrollments"
      allowedRoles={['admin']}
      onRefresh={fetchData}
    >
      {/* Top Filter and Actions Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, roll, or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg transition"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-700"
          >
            <option value="">All Classes</option>
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            onClick={openAddModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-xs transition shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Enroll Student</span>
          </button>
        </div>
      </div>

      {/* Students Data Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-extrabold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-4 px-5">Student Identity</th>
                <th className="py-4 px-4">Roll Number</th>
                <th className="py-4 px-4">Class & Section</th>
                <th className="py-4 px-4">Parent Details</th>
                <th className="py-4 px-4">Account Status</th>
                <th className="py-4 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    Loading students...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No students found matching your criteria.
                  </td>
                </tr>
              ) : (
                students.map((s) => (
                  <tr key={s._id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <AvatarUploader
                          currentAvatar={s.user?.avatar}
                          name={s.user?.name}
                          targetUserId={s.user?._id || s.user?.userId}
                          size="sm"
                          onSuccess={fetchData}
                        />
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{s.user?.name}</p>
                          <p className="text-[11px] text-slate-400 font-mono">{s.user?.userId} • {s.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-700">
                      #{s.rollNumber}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700">
                      {s.class?.name || 'Class 10'} — {s.section}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-800">{s.parentName}</p>
                      <p className="text-slate-400 text-[11px]">{s.parentPhone}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleActive(s)}
                        title="Click to toggle status"
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition ${
                          s.user?.isActive
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                        }`}
                      >
                        {s.user?.isActive ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Active
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3 text-rose-600" /> Inactive
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openViewModal(s)}
                          title="View Profile"
                          className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(s)}
                          title="Edit Details"
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(s._id)}
                          title="Delete Record"
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-bold text-slate-800 text-base">Enroll New Student</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} noValidate className="space-y-4 mt-4 text-xs">
              {submitError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span className="font-semibold">{submitError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value });
                      if (formErrors.name) setFormErrors((p) => ({ ...p, name: '' }));
                    }}
                    className={`w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 ${formErrors.name ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'}`}
                    placeholder="e.g. Aryan Sharma"
                  />
                  {formErrors.name && <p className="text-[11px] text-rose-600 mt-1 font-medium">{formErrors.name}</p>}
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value });
                      if (formErrors.email) setFormErrors((p) => ({ ...p, email: '' }));
                    }}
                    className={`w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 ${formErrors.email ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'}`}
                    placeholder="aryan@gmail.com"
                  />
                  {formErrors.email && <p className="text-[11px] text-rose-600 mt-1 font-medium">{formErrors.email}</p>}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Class *</label>
                  <select
                    required
                    value={formData.classId}
                    onChange={(e) => {
                      setFormData({ ...formData, classId: e.target.value });
                      if (formErrors.classId) setFormErrors((p) => ({ ...p, classId: '' }));
                    }}
                    className={`w-full mt-1 p-2 border rounded-lg ${formErrors.classId ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'}`}
                  >
                    <option value="">Select Class</option>
                    {classes.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  {formErrors.classId && <p className="text-[11px] text-rose-600 mt-1 font-medium">{formErrors.classId}</p>}
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Section *</label>
                  <input
                    type="text"
                    required
                    value={formData.section}
                    onChange={(e) => {
                      setFormData({ ...formData, section: e.target.value.toUpperCase() });
                      if (formErrors.section) setFormErrors((p) => ({ ...p, section: '' }));
                    }}
                    className={`w-full mt-1 p-2 border rounded-lg uppercase ${formErrors.section ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'}`}
                    placeholder="A"
                  />
                  {formErrors.section && <p className="text-[11px] text-rose-600 mt-1 font-medium">{formErrors.section}</p>}
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Roll Number *</label>
                  <input
                    type="text"
                    required
                    value={formData.rollNumber}
                    onChange={(e) => {
                      setFormData({ ...formData, rollNumber: e.target.value });
                      if (formErrors.rollNumber) setFormErrors((p) => ({ ...p, rollNumber: '' }));
                    }}
                    className={`w-full mt-1 p-2 border rounded-lg ${formErrors.rollNumber ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'}`}
                    placeholder="104"
                  />
                  {formErrors.rollNumber && <p className="text-[11px] text-rose-600 mt-1 font-medium">{formErrors.rollNumber}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Parent / Guardian Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.parentName}
                    onChange={(e) => {
                      setFormData({ ...formData, parentName: e.target.value });
                      if (formErrors.parentName) setFormErrors((p) => ({ ...p, parentName: '' }));
                    }}
                    className={`w-full mt-1 p-2 border rounded-lg ${formErrors.parentName ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'}`}
                    placeholder="Rajesh Sharma"
                  />
                  {formErrors.parentName && <p className="text-[11px] text-rose-600 mt-1 font-medium">{formErrors.parentName}</p>}
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Parent Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={formData.parentPhone}
                    onChange={(e) => {
                      setFormData({ ...formData, parentPhone: e.target.value });
                      if (formErrors.parentPhone) setFormErrors((p) => ({ ...p, parentPhone: '' }));
                    }}
                    className={`w-full mt-1 p-2 border rounded-lg ${formErrors.parentPhone ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'}`}
                    placeholder="9876543210"
                  />
                  {formErrors.parentPhone && <p className="text-[11px] text-rose-600 mt-1 font-medium">{formErrors.parentPhone}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full mt-1 p-2 border border-slate-300 rounded-lg"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Blood Group</label>
                  <input
                    type="text"
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                    className="w-full mt-1 p-2 border border-slate-300 rounded-lg"
                    placeholder="O+"
                  />
                </div>
              </div>

              {/* Create Student Password Section */}
              <div className="p-3.5 bg-emerald-50/70 rounded-xl border border-emerald-200">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-bold text-emerald-950 flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Create Student Login Password *</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setFormData({ ...formData, password: generateStrongPassword('STD') });
                      if (formErrors.password) setFormErrors((p) => ({ ...p, password: '' }));
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-emerald-300 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 transition"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Generate</span>
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showAddPassword ? 'text' : 'password'}
                    required
                    value={formData.password}
                    onChange={(e) => {
                      setFormData({ ...formData, password: e.target.value });
                      if (formErrors.password) setFormErrors((p) => ({ ...p, password: '' }));
                    }}
                    className={`w-full p-2 pr-9 border rounded-lg bg-white font-mono ${formErrors.password ? 'border-rose-400' : 'border-emerald-300'}`}
                    placeholder="Min 6 characters (e.g. STD@2026)"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAddPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label="Toggle password visibility"
                  >
                    {showAddPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {formErrors.password ? (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">{formErrors.password}</p>
                ) : (
                  <p className="text-[10px] text-emerald-800 mt-1">
                    Student is password se /login par sign in kar sakte hain (min 6 characters).
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg disabled:opacity-50"
                >
                  {submitting ? 'Enrolling...' : 'Confirm Registration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-bold text-slate-800 text-base">Update Student Record</h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} noValidate className="space-y-4 mt-4 text-xs">
              {submitError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span className="font-semibold">{submitError}</span>
                </div>
              )}

              <div className="flex flex-col items-center justify-center py-2 px-3 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <AvatarUploader
                  currentAvatar={selectedStudent?.user?.avatar}
                  name={selectedStudent?.user?.name || formData.name}
                  targetUserId={selectedStudent?.user?._id || selectedStudent?.user?.userId}
                  size="lg"
                  onSuccess={(url: string) => {
                    setSelectedStudent((prev: any) => ({
                      ...prev,
                      user: { ...prev.user, avatar: url },
                    }));
                    fetchData();
                  }}
                />
                <span className="text-[11px] text-slate-500 font-medium mt-1">Super Admin: Change Student Profile Picture</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value });
                      if (formErrors.name) setFormErrors((p) => ({ ...p, name: '' }));
                    }}
                    className={`w-full mt-1 p-2 border rounded-lg ${formErrors.name ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'}`}
                  />
                  {formErrors.name && <p className="text-[11px] text-rose-600 mt-1 font-medium">{formErrors.name}</p>}
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value });
                      if (formErrors.email) setFormErrors((p) => ({ ...p, email: '' }));
                    }}
                    className={`w-full mt-1 p-2 border rounded-lg ${formErrors.email ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'}`}
                  />
                  {formErrors.email && <p className="text-[11px] text-rose-600 mt-1 font-medium">{formErrors.email}</p>}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Class *</label>
                  <select
                    value={formData.classId}
                    onChange={(e) => {
                      setFormData({ ...formData, classId: e.target.value });
                      if (formErrors.classId) setFormErrors((p) => ({ ...p, classId: '' }));
                    }}
                    className={`w-full mt-1 p-2 border rounded-lg ${formErrors.classId ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'}`}
                  >
                    {classes.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  {formErrors.classId && <p className="text-[11px] text-rose-600 mt-1 font-medium">{formErrors.classId}</p>}
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Section *</label>
                  <input
                    type="text"
                    value={formData.section}
                    onChange={(e) => {
                      setFormData({ ...formData, section: e.target.value.toUpperCase() });
                      if (formErrors.section) setFormErrors((p) => ({ ...p, section: '' }));
                    }}
                    className={`w-full mt-1 p-2 border rounded-lg uppercase ${formErrors.section ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'}`}
                  />
                  {formErrors.section && <p className="text-[11px] text-rose-600 mt-1 font-medium">{formErrors.section}</p>}
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Roll Number *</label>
                  <input
                    type="text"
                    value={formData.rollNumber}
                    onChange={(e) => {
                      setFormData({ ...formData, rollNumber: e.target.value });
                      if (formErrors.rollNumber) setFormErrors((p) => ({ ...p, rollNumber: '' }));
                    }}
                    className={`w-full mt-1 p-2 border rounded-lg ${formErrors.rollNumber ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'}`}
                  />
                  {formErrors.rollNumber && <p className="text-[11px] text-rose-600 mt-1 font-medium">{formErrors.rollNumber}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700">Parent Name *</label>
                  <input
                    type="text"
                    value={formData.parentName}
                    onChange={(e) => {
                      setFormData({ ...formData, parentName: e.target.value });
                      if (formErrors.parentName) setFormErrors((p) => ({ ...p, parentName: '' }));
                    }}
                    className={`w-full mt-1 p-2 border rounded-lg ${formErrors.parentName ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'}`}
                  />
                  {formErrors.parentName && <p className="text-[11px] text-rose-600 mt-1 font-medium">{formErrors.parentName}</p>}
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Parent Mobile Number</label>
                  <input
                    type="tel"
                    value={formData.parentPhone}
                    onChange={(e) => {
                      setFormData({ ...formData, parentPhone: e.target.value });
                      if (formErrors.parentPhone) setFormErrors((p) => ({ ...p, parentPhone: '' }));
                    }}
                    className={`w-full mt-1 p-2 border rounded-lg ${formErrors.parentPhone ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'}`}
                  />
                  {formErrors.parentPhone && <p className="text-[11px] text-rose-600 mt-1 font-medium">{formErrors.parentPhone}</p>}
                </div>
              </div>

              {/* Password Update / Reset Field */}
              <div className="p-3.5 bg-amber-50/80 rounded-xl border border-amber-200">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-bold text-amber-950 text-xs flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-amber-700" />
                    <span>Update / Reset Student Password (Optional)</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setFormData({ ...formData, password: generateStrongPassword('STD') });
                      if (formErrors.password) setFormErrors((p) => ({ ...p, password: '' }));
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-[11px] font-bold text-amber-900 hover:bg-amber-100 transition"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Generate</span>
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showEditPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => {
                      setFormData({ ...formData, password: e.target.value });
                      if (formErrors.password) setFormErrors((p) => ({ ...p, password: '' }));
                    }}
                    placeholder="Enter new password (min 6 chars) or leave blank to keep current"
                    className={`w-full p-2 pr-9 border rounded-lg text-xs bg-white font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 ${formErrors.password ? 'border-rose-400' : 'border-amber-300'}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label="Toggle password visibility"
                  >
                    {showEditPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {formErrors.password ? (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">{formErrors.password}</p>
                ) : (
                  <span className="text-[10px] text-amber-800 mt-1 block">
                    Naya password likh kar &quot;Save Changes&quot; karne par updated credentials copy popup mil jayega.
                  </span>
                )}
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Student Profile Modal */}
      {showViewModal && selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Student Profile</span>
              <button
                onClick={() => setShowViewModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-center py-4">
              <div className="flex justify-center mb-2">
                <AvatarUploader
                  currentAvatar={selectedStudent.user?.avatar}
                  name={selectedStudent.user?.name}
                  targetUserId={selectedStudent.user?._id || selectedStudent.user?.userId}
                  size="xl"
                  onSuccess={(url: string) => {
                    setSelectedStudent((prev: any) => ({
                      ...prev,
                      user: { ...prev.user, avatar: url },
                    }));
                    fetchData();
                  }}
                />
              </div>
              <h3 className="font-bold text-lg text-slate-800 mt-2">{selectedStudent.user?.name}</h3>
              <p className="text-xs text-emerald-600 font-semibold font-mono">
                {selectedStudent.user?.userId} • Roll #{selectedStudent.rollNumber}
              </p>
            </div>

            <div className="space-y-2 bg-slate-50 p-4 rounded-xl text-xs border border-slate-100">
              <div className="flex justify-between">
                <span className="text-slate-500">Class & Section:</span>
                <span className="font-semibold text-slate-800">
                  {selectedStudent.class?.name} - {selectedStudent.section}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Email / Login ID:</span>
                <span className="font-semibold text-slate-800">{selectedStudent.user?.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Student Roll / User ID:</span>
                <span className="font-mono font-bold text-emerald-700">{selectedStudent.user?.userId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Parent Name:</span>
                <span className="font-semibold text-slate-800">{selectedStudent.parentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Parent Contact:</span>
                <span className="font-semibold text-slate-800">{selectedStudent.parentPhone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Blood Group:</span>
                <span className="font-semibold text-slate-800">{selectedStudent.bloodGroup || 'O+'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className={`font-bold ${selectedStudent.user?.isActive ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {selectedStudent.user?.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowViewModal(false);
                  openEditModal(selectedStudent);
                }}
                className="w-full py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2"
              >
                <Key className="w-3.5 h-3.5" />
                <span>Reset Password / Edit Student</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student Created Credentials Success Modal */}
      {createdCredentials && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-emerald-100 text-slate-800 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900">
                    {createdCredentials.isPasswordReset
                      ? 'Student Password Updated!'
                      : 'Student Enrolled Successfully!'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {createdCredentials.isPasswordReset
                      ? 'Updated login credentials ready to share'
                      : 'Student login credentials generated'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setCreatedCredentials(null);
                  setCopied(false);
                }}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200/80 space-y-2 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-emerald-200/60">
                <span className="text-emerald-900 font-semibold">Student Name:</span>
                <span className="font-bold text-slate-900">{createdCredentials.name}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-emerald-200/60">
                <span className="text-emerald-900 font-semibold">Student User ID:</span>
                <span className="font-mono font-black text-emerald-800">{createdCredentials.userId}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-emerald-200/60">
                <span className="text-emerald-900 font-semibold">Student Gmail / Email:</span>
                <span className="font-mono font-bold text-slate-800">{createdCredentials.email}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-emerald-900 font-semibold">Login Password:</span>
                <span className="font-mono font-black bg-white px-2 py-0.5 rounded border border-emerald-300 text-emerald-950">
                  {createdCredentials.password}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              Student ya unke parents ko ye credentials de sakte hain. Student <strong className="text-slate-800">/login</strong> par ja kar apna <strong>Email ya User ID</strong> aur <strong>Password</strong> daal kar direct login kar sakte hain.
            </p>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  const text = `Success Point School - Student Login Credentials\nName: ${createdCredentials.name}\nUser ID: ${createdCredentials.userId}\nLogin Email: ${createdCredentials.email}\nPassword: ${createdCredentials.password}\nLogin Portal: ${window.location.origin}/login`;
                  navigator.clipboard.writeText(text);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 3000);
                }}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Credentials Copied!' : 'Copy Credentials'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreatedCredentials(null);
                  setCopied(false);
                }}
                className="px-5 py-3 border border-slate-300 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-700 transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
