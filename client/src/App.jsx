import {
  useDocumentControl,
  STATUS_OPTIONS,
  CHANNEL_OPTIONS,
} from './hooks/useDocumentControl';

export default function App() {
  const {
    submissions,
    filtered,
    allDocuments,
    allRevisions,
    sentCount,
    draftBlockCount,
    loading,
    alertModal,
    closeModal,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    selectedDocId,
    setSelectedDocId,
    revisionCode,
    setRevisionCode,
    isApproved,
    setIsApproved,
    setPdfFile,
    newRevisionId,
    setNewRevisionId,
    recipient,
    setRecipient,
    channel,
    setChannel,
    newStatus,
    setNewStatus,
    owner,
    setOwner,
    handleStatusChange,
    handleToggleApproval,
    handleUpload,
    handleCreateSubmission,
  } = useDocumentControl();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Meranti Document Control</h1>
            <p className="text-sm text-slate-500">Submission Register & Revision Approval Gate</p>
          </div>
          <span className="text-xs font-medium px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 w-fit">
            API Connected (MySQL)
          </span>
        </header>

        {/* Alerts */}
        {alertModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full p-6 space-y-4">
              <div
                className={`flex items-center gap-2 font-semibold text-base ${alertModal.type === 'error' ? 'text-red-600' : 'text-emerald-600'
                  }`}
              >
                <span>{alertModal.type === 'error' ? '⚠️' : '✅'}</span>
                <span>{alertModal.type === 'error' ? 'Action Blocked' : 'Success'}</span>
              </div>
              <p className="text-sm text-slate-700">{alertModal.message}</p>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className={`text-white text-sm font-medium px-4 py-2 rounded-lg ${alertModal.type === 'error'
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs text-slate-500 uppercase font-semibold">Total Submissions</p>
            <p className="text-2xl font-bold mt-1">{submissions.length}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs text-slate-500 uppercase font-semibold">Sent</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">{sentCount}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs text-slate-500 uppercase font-semibold">Unapproved Drafts (Blocked)</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{draftBlockCount}</p>
          </div>
        </div>

        {/* Forms Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* 1. Upload Drawing Revision */}
          <form onSubmit={handleUpload} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-base font-semibold text-slate-800">1. Upload Drawing Revision (PDF)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Document</label>
                <select
                  value={selectedDocId}
                  onChange={(e) => setSelectedDocId(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                >
                  {allDocuments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.projectCode} - {d.docNumber  || d.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Revision Code</label>
                <input
                  type="text"
                  placeholder="e.g. RevC_DRAFT"
                  value={revisionCode}
                  onChange={(e) => setRevisionCode(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">PDF File</label>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setPdfFile(e.target.files[0])}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border file:border-slate-300 file:text-xs file:font-medium file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer"
                />
              </div>
              <div className="flex items-end justify-between gap-3">
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pb-2">
                  <input
                    type="checkbox"
                    checked={isApproved}
                    onChange={(e) => setIsApproved(e.target.checked)}
                  />
                  Approved?
                </label>
                <button
                  type="submit"
                  className="bg-slate-900 hover:bg-slate-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
                >
                  Upload PDF
                </button>
              </div>
            </div>
          </form>

          {/* 2. Log New Submission */}
          <form onSubmit={handleCreateSubmission} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-base font-semibold text-slate-800">2. Log New Submission</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">Revision</label>
                <select
                  value={newRevisionId}
                  onChange={(e) => setNewRevisionId(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                >
                  {allRevisions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Recipient</label>
                <input
                  type="text"
                  placeholder="e.g. JKR Sarawak"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Owner</label>
                <input
                  type="text"
                  placeholder="e.g. Aina"
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Channel</label>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                >
                  {CHANNEL_OPTIONS.map((ch) => (
                    <option key={ch} value={ch}>{ch}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
                >
                  Log
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Search by project, doc no, recipient, or owner..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="All">All Statuses</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>

        {/* Submission Register Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
          {loading ? (
            <p className="p-6 text-sm text-slate-500">Loading submissions...</p>
          ) : (
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-100 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="p-3">Project / Doc</th>
                  <th className="p-3">Revision & Gate</th>
                  <th className="p-3">Recipient & Channel</th>
                  <th className="p-3">Owner</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.map((s) => {
                  const rev = s.revision;
                  const doc = rev?.document;
                  return (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="p-3">
                        <div className="font-semibold text-slate-900">{doc?.project?.code}</div>
                        <div className="text-xs text-slate-500">{doc?.docNumber} — {doc?.title}</div>
                      </td>
                      <td className="p-3 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold">{rev?.revisionCode}</span>
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${rev?.isApprovedForIssue
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-700'
                              }`}
                          >
                            {rev?.isApprovedForIssue ? 'Approved' : 'Draft Hold'}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs">
                          <button
                            onClick={() => handleToggleApproval(rev)}
                            className="text-blue-600 hover:underline"
                          >
                            {rev?.isApprovedForIssue ? 'Put on Hold' : 'Approve for Issue'}
                          </button>
                          {rev?.filePath && (
                            <a
                              href={`http://localhost:5000/${rev.filePath}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-slate-600 hover:text-slate-900 underline"
                            >
                              View PDF
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="text-slate-800">{s.recipient}</div>
                        <div className="text-xs text-slate-500">{s.channel}</div>
                      </td>
                      <td className="p-3 text-slate-700">{s.owner || '—'}</td>
                      <td className="p-3">
                        <select
                          value={s.status}
                          onChange={(e) => handleStatusChange(s.id, e.target.value)}
                          className="border border-slate-300 rounded-md px-2 py-1 text-xs bg-white"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
