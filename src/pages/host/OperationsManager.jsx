import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CheckSquare, Plus, CheckCircle, Clock, Trash2 } from 'lucide-react';
import { supabase } from '../../config/supabaseClient';

export default function OperationsManager(props) {
  // 1. Read props or fallback to React Router's Outlet Context
  const outletContext = useOutletContext() || {};
  const initialProperties = props.properties || outletContext.properties || [];
  const initialTasks = props.tasks || outletContext.tasks || [];
  const setTasks = props.setTasks || outletContext.setTasks || (() => {});
  const showToast = props.showToast || outletContext.showToast;

  const [properties, setProperties] = useState(initialProperties);
  const [tasks, setLocalTasks] = useState(initialTasks);
  const [taskTitle, setTaskTitle] = useState('');
  const [selectedPropertyId, setSelectedPropertyId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Sync state with incoming props/context
  useEffect(() => {
    if (initialProperties.length > 0) {
      setProperties(initialProperties);
      if (!selectedPropertyId) {
        setSelectedPropertyId(initialProperties[0].id);
      }
    }
  }, [initialProperties]);

  useEffect(() => {
    setLocalTasks(initialTasks);
  }, [initialTasks]);

  // 2. Self-heal: Fetch host properties and tasks directly if none were passed
  useEffect(() => {
    async function fetchHostOperationsData() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        // Fetch properties if empty
        if (properties.length === 0) {
          const { data: propData } = await supabase
            .from('properties')
            .select('id, name, title')
            .eq('host_id', user.id);

          if (propData && propData.length > 0) {
            setProperties(propData);
            setSelectedPropertyId(propData[0].id);
          }
        }

        // Fetch tasks if empty
        if (tasks.length === 0) {
          const { data: taskData } = await supabase
            .from('tasks')
            .select('*')
            .eq('host_id', user.id)
            .order('created_at', { ascending: false });

          if (taskData) {
            setLocalTasks(taskData);
            setTasks(taskData);
          }
        }
      } catch (err) {
        console.error('Failed to fetch operations data:', err);
      }
    }

    fetchHostOperationsData();
  }, []);

  // 3. Add Task Handler
  const handleAddTask = async (e) => {
    e.preventDefault();

    if (!taskTitle.trim()) {
      showToast?.('Please enter a task title.', 'error');
      return;
    }

    try {
      setSubmitting(true);

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError || !user) throw new Error('User session not found.');

      const targetPropertyId =
        selectedPropertyId || (properties.length > 0 ? properties[0].id : null);

      const newTaskPayload = {
        host_id: user.id,
        property_id: targetPropertyId,
        title: taskTitle.trim(),
        type: 'Cleaning',
        due_date: new Date().toISOString().split('T')[0],
        status: 'Pending',
      };

      const { data, error } = await supabase
        .from('tasks')
        .insert([newTaskPayload])
        .select();

      if (error) throw error;

      if (data && data[0]) {
        const updated = [...(tasks || []), data[0]];
        setLocalTasks(updated);
        setTasks(updated);
        setTaskTitle('');
        showToast?.('Operational task created successfully!', 'success');
      }
    } catch (err) {
      console.error('Task creation error:', err);
      showToast?.(`Failed to create task: ${err.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // 4. Toggle Task Status (Pending / Completed)
  const handleToggleStatus = async (taskId, currentStatus) => {
    const isCurrentlyCompleted = (currentStatus || '').toLowerCase() === 'completed';
    const newStatus = isCurrentlyCompleted ? 'Pending' : 'Completed';

    try {
      setActionLoadingId(taskId);

      const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus })
        .eq('id', taskId);

      if (error) throw error;

      const updateTaskState = (prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t));

      setLocalTasks(updateTaskState);
      setTasks(updateTaskState);

      showToast?.(`Task marked as ${newStatus}`, 'success');
    } catch (err) {
      console.error('Status toggle error:', err);
      showToast?.(`Failed to update task: ${err.message}`, 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  // 5. Delete Task Handler
  const handleDeleteTask = async (taskId) => {
    try {
      setActionLoadingId(taskId);

      const { error } = await supabase.from('tasks').delete().eq('id', taskId);

      if (error) throw error;

      const filterTaskState = (prev) => prev.filter((t) => t.id !== taskId);
      setLocalTasks(filterTaskState);
      setTasks(filterTaskState);

      showToast?.('Task deleted', 'success');
    } catch (err) {
      console.error('Task deletion error:', err);
      showToast?.(`Failed to delete task: ${err.message}`, 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="operations-wrapper">
      <div className="operations-card">
        {/* Header */}
        <h3 className="operations-title">
          <CheckSquare className="operations-icon" />
          <span>Calendar & Operational Tasks</span>
        </h3>

        {/* Task Creation Form */}
        <form onSubmit={handleAddTask} className="task-form">
          {properties.length > 0 && (
            <select
              value={selectedPropertyId}
              onChange={(e) => setSelectedPropertyId(e.target.value)}
              className="task-select"
              disabled={submitting}
            >
              {properties.map((prop) => (
                <option key={prop.id} value={prop.id}>
                  {prop.name || prop.title || `Property #${prop.id}`}
                </option>
              ))}
            </select>
          )}

          <input
            type="text"
            placeholder="Add turnover task (e.g., Deep Clean Kitchen)..."
            value={taskTitle}
            onChange={(e) => setTaskTitle(e.target.value)}
            className="task-input"
            disabled={submitting}
          />

          <button
            type="submit"
            disabled={submitting || !taskTitle.trim()}
            className="task-submit-btn"
          >
            <Plus size={16} />
            <span>{submitting ? 'Adding...' : 'Add Task'}</span>
          </button>
        </form>

        {/* Task List */}
        <div className="task-list">
          {tasks.length === 0 ? (
            <p className="task-empty">No operational tasks found.</p>
          ) : (
            tasks.map((task) => {
              const isCompleted = (task.status || '').toLowerCase() === 'completed';
              const isLoading = actionLoadingId === task.id;

              return (
                <div
                  key={task.id}
                  className={`task-item ${isCompleted ? 'completed-item' : ''}`}
                >
                  <div className="task-left">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(task.id, task.status)}
                      disabled={isLoading}
                      className="task-toggle-btn"
                      title={`Mark as ${isCompleted ? 'Pending' : 'Completed'}`}
                    >
                      {isCompleted ? (
                        <CheckCircle className="icon-completed" size={18} />
                      ) : (
                        <Clock className="icon-pending" size={18} />
                      )}
                    </button>
                    <span
                      className={`task-title-text ${
                        isCompleted ? 'line-through' : ''
                      }`}
                    >
                      {task.title}
                    </span>
                  </div>

                  <div className="task-right">
                    <span className={`task-badge ${(task.status || 'Pending').toLowerCase()}`}>
                      {task.status || 'Pending'}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleDeleteTask(task.id)}
                      disabled={isLoading}
                      className="task-delete-btn"
                      title="Delete task"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}