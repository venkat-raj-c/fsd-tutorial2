import React, { useEffect, useState } from 'react';

function AttendanceManager() {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [studentName, setStudentName] = useState('');
  const [date, setDate] = useState('');

  const loadAttendance = async () => {
    try {
      const response = await fetch('/api/attendance');
      if (!response.ok) {
        throw new Error('Server error fetching attendance list');
      }
      const data = await response.json();
      setAttendance(data);
      setError('');
    } catch (fetchError) {
      setError(fetchError.message || 'Unable to fetch attendance records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAttendance();
  }, []);

  const updateStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Present' ? 'Absent' : 'Present';

    try {
      const response = await fetch(`/api/attendance/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });

      if (!response.ok) {
        throw new Error('Unable to update status');
      }

      const updatedItem = await response.json();
      setAttendance((current) =>
        current.map((item) => (item._id === id ? updatedItem : item))
      );
    } catch (updateError) {
      setError(updateError.message || 'Update request failed');
    }
  };

  const deleteRecord = async (id) => {
    try {
      const response = await fetch(`/api/attendance/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Unable to delete record');
      }

      setAttendance((current) => current.filter((item) => item._id !== id));
      setError('');
    } catch (deleteError) {
      setError(deleteError.message || 'Delete request failed');
    }
  };

  const createRecord = async (event) => {
    event.preventDefault();
    if (!studentName.trim() || !date.trim()) {
      setError('Please add both student name and date');
      return;
    }

    try {
      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentName: studentName.trim(), date: date.trim(), status: 'Present' })
      });

      if (!response.ok) {
        throw new Error('Unable to add new attendance record');
      }

      const newRecord = await response.json();
      setAttendance((current) => [...current, newRecord]);
      setStudentName('');
      setDate('');
      setError('');
    } catch (createError) {
      setError(createError.message || 'Create request failed');
    }
  };

  return (
    <div style={{ maxWidth: 980, margin: '0 auto', padding: 24, fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ textAlign: 'center', marginBottom: 18 }}>Student Attendance Manager</h1>

      <form onSubmit={createRecord} style={{ marginBottom: 18, display: 'grid', gap: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <input
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Student name"
            style={{ padding: 10, fontSize: 16, borderRadius: 6, border: '1px solid #ccc' }}
          />
          <input
            value={date}
            onChange={(e) => setDate(e.target.value)}
            placeholder="Date (YYYY-MM-DD)"
            style={{ padding: 10, fontSize: 16, borderRadius: 6, border: '1px solid #ccc' }}
          />
        </div>
        <button
          type="submit"
          style={{ width: 160, padding: 10, fontSize: 16, borderRadius: 6, border: 'none', background: '#007bff', color: '#fff', cursor: 'pointer' }}
        >
          Add Attendance
        </button>
      </form>

      {error && (
        <div style={{ marginBottom: 18, color: '#c00', fontWeight: 600 }}>{error}</div>
      )}

      {loading ? (
        <div>Loading attendance list…</div>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: 12, borderBottom: '2px solid #ddd' }}>Student</th>
              <th style={{ textAlign: 'left', padding: 12, borderBottom: '2px solid #ddd' }}>Date</th>
              <th style={{ textAlign: 'left', padding: 12, borderBottom: '2px solid #ddd' }}>Status</th>
              <th style={{ padding: 12, borderBottom: '2px solid #ddd' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {attendance.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ padding: 18 }}>No attendance records available.</td>
              </tr>
            ) : (
              attendance.map((record) => (
                <tr key={record._id}>
                  <td style={{ padding: 12, borderBottom: '1px solid #eee' }}>{record.studentName}</td>
                  <td style={{ padding: 12, borderBottom: '1px solid #eee' }}>{record.date}</td>
                  <td style={{ padding: 12, borderBottom: '1px solid #eee' }}>{record.status}</td>
                  <td style={{ padding: 12, borderBottom: '1px solid #eee' }}>
                    <button
                      onClick={() => updateStatus(record._id, record.status)}
                      style={{ marginRight: 8, padding: '8px 12px', borderRadius: 6, border: 'none', cursor: 'pointer', background: '#28a745', color: '#fff' }}
                    >
                      Toggle Status
                    </button>
                    <button
                      onClick={() => deleteRecord(record._id)}
                      style={{ padding: '8px 12px', borderRadius: 6, border: 'none', cursor: 'pointer', background: '#dc3545', color: '#fff' }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AttendanceManager;
