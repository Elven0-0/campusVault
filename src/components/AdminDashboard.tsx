import React, { useState } from 'react';
import { Upload, Trash2, Eye, Edit3, Archive, CheckCircle, LogOut, Plus } from 'lucide-react';
import { AcademicResource, ExamType, ResourceCategory, SyllabusStatus } from '../types';
import { SUBJECTS } from '../data/resources';

interface AdminDashboardProps {
  resources: AcademicResource[];
  onAddResource: (res: AcademicResource) => void;
  onUpdateResource: (res: AcademicResource) => void;
  onDeleteResource: (id: string) => void;
  onPreview: (res: AcademicResource) => void;
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  resources,
  onAddResource,
  onUpdateResource,
  onDeleteResource,
  onPreview,
  onLogout,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [subjectCode, setSubjectCode] = useState(SUBJECTS[0].code);
  const [category, setCategory] = useState<ResourceCategory>('Question Paper');
  const [semester, setSemester] = useState('Semester 1');
  const [year, setYear] = useState(2026);
  const [examType, setExamType] = useState<ExamType>('End-Semester');
  const [regulation, setRegulation] = useState('R2026');
  const [syllabusStatus, setSyllabusStatus] = useState<SyllabusStatus>('Current');
  const [fileName, setFileName] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [description, setDescription] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSubjectCode(SUBJECTS[0].code);
    setCategory('Question Paper');
    setSemester('Semester 1');
    setYear(2026);
    setExamType('End-Semester');
    setRegulation('R2026');
    setSyllabusStatus('Current');
    setFileName('');
    setFileUrl('');
    setDescription('');
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setFileUrl(URL.createObjectURL(file));
    if (!title) {
      setTitle(file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' '));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = SUBJECTS.find((s) => s.code === subjectCode) || SUBJECTS[0];
    const payload: AcademicResource = {
      id: editingId || `custom-${Date.now()}`,
      title: title.trim() || `${subject.shortName} ${category} (${year})`,
      fileName: fileName || `${subject.code}_${year}.pdf`,
      fileUrl: fileUrl || `/resources/${subject.code}/2023_Jan.pdf`,
      subjectCode: subject.code,
      subjectName: subject.name,
      category,
      semester,
      year,
      examType: category === 'Lab Manual' ? 'Lab Manual' : category === 'Syllabus' ? 'Syllabus' : examType,
      regulation,
      format: 'PDF',
      syllabusStatus: category === 'Syllabus' ? syllabusStatus : undefined,
      description: description.trim() || `Uploaded via CampusVault Admin Console for ${subject.name}.`,
      topics: [subject.name, category],
      addedAt: new Date().toISOString().slice(0, 10),
    };

    if (editingId) {
      onUpdateResource(payload);
    } else {
      onAddResource(payload);
    }
    resetForm();
  };

  const startEdit = (res: AcademicResource) => {
    setEditingId(res.id);
    setTitle(res.title);
    setSubjectCode(res.subjectCode);
    setCategory(res.category);
    setSemester(res.semester);
    setYear(res.year);
    setExamType(res.examType);
    setRegulation(res.regulation);
    setSyllabusStatus(res.syllabusStatus || 'Current');
    setFileName(res.fileName);
    setFileUrl(res.fileUrl);
    setDescription(res.description);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Resource Management</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Upload PDFs, manage metadata, preview documents before publishing, and archive syllabi.
          </p>
        </div>
        <button
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
        >
          <LogOut className="w-4 h-4" /> Sign Out Admin
        </button>
      </div>

      {/* Upload / Edit Form */}
      <form onSubmit={handleSubmit} className="rounded-2xl p-5 glass-card space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Plus className="w-4 h-4 text-indigo-500" />
          {editingId ? 'Edit Document Metadata' : 'Upload New Academic PDF'}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder="Document Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-3.5 py-2 rounded-xl text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
          />
          <select
            value={subjectCode}
            onChange={(e) => setSubjectCode(e.target.value)}
            className="px-3.5 py-2 rounded-xl text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
          >
            {SUBJECTS.map((s) => (
              <option key={s.code} value={s.code}>
                {s.code} — {s.name}
              </option>
            ))}
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ResourceCategory)}
            className="px-3.5 py-2 rounded-xl text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
          >
            <option value="Question Paper">Question Paper</option>
            <option value="Lab Manual">Lab Manual</option>
            <option value="Syllabus">Syllabus</option>
          </select>

          <select
            value={examType}
            onChange={(e) => setExamType(e.target.value as ExamType)}
            className="px-3.5 py-2 rounded-xl text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
          >
            <option value="Internal Assessment">Internal Assessment</option>
            <option value="Mid-Semester">Mid-Semester</option>
            <option value="End-Semester">End-Semester</option>
            <option value="Model Exam">Model Exam</option>
            <option value="Supplementary">Supplementary</option>
          </select>
          <input
            type="number"
            min={2020}
            max={2030}
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="px-3.5 py-2 rounded-xl text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
          />
          <input
            type="text"
            placeholder="Regulation (e.g. R2026)"
            value={regulation}
            onChange={(e) => setRegulation(e.target.value)}
            className="px-3.5 py-2 rounded-xl text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer">
            <Upload className="w-4 h-4 text-indigo-500" />
            {fileName || 'Select PDF File'}
            <input type="file" accept="application/pdf" onChange={handleFileSelect} className="hidden" />
          </label>

          {category === 'Syllabus' && (
            <select
              value={syllabusStatus}
              onChange={(e) => setSyllabusStatus(e.target.value as SyllabusStatus)}
              className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            >
              <option value="Current">Syllabus Status: Current</option>
              <option value="Archived">Syllabus Status: Archived</option>
            </select>
          )}

          <button
            type="submit"
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
          >
            {editingId ? 'Save Changes' : 'Publish Document'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Managed Inventory Table */}
      <div className="rounded-2xl glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/80 dark:bg-slate-900/80 text-slate-500 dark:text-slate-400 uppercase">
              <tr>
                <th className="px-4 py-3">Document</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Type / Year</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {resources.map((res) => (
                <tr key={res.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                    <div>{res.title}</div>
                    <div className="text-[11px] text-slate-500">{res.fileName}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-indigo-600 dark:text-indigo-400">{res.subjectCode}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                    {res.category} • {res.year}
                  </td>
                  <td className="px-4 py-3">
                    {res.category === 'Syllabus' ? (
                      <button
                        onClick={() =>
                          onUpdateResource({
                            ...res,
                            syllabusStatus: res.syllabusStatus === 'Archived' ? 'Current' : 'Archived',
                          })
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold ${
                          res.syllabusStatus === 'Archived'
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                            : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                        }`}
                      >
                        {res.syllabusStatus === 'Archived' ? <Archive className="w-3 h-3" /> : <CheckCircle className="w-3 h-3" />}
                        {res.syllabusStatus || 'Current'}
                      </button>
                    ) : (
                      <span className="text-slate-500">Published</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => onPreview(res)}
                        className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700"
                        title="Preview"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => startEdit(res)}
                        className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700"
                        title="Edit Metadata"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteResource(res.id)}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
