import { useState, useEffect } from 'react';
import { ForwardingRule, CreateForwardingRuleDto } from '../types/forwardingRule';
import { forwardingRulesApi } from '../services/forwardingRulesApi';
import ForwardingRuleForm from '../components/ForwardingRuleForm';
import Modal from '../components/Modal';

export default function ForwardingRules() {
  const [rules, setRules] = useState<ForwardingRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<ForwardingRule | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    loadRules();
  }, []);

  const loadRules = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await forwardingRulesApi.getAll();
      setRules(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load forwarding rules');
      console.error('Error loading rules:', err);
    } finally {
      setLoading(false);
    }
  };

  const showSuccess = (message: string) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleCreate = async (data: CreateForwardingRuleDto) => {
    try {
      await forwardingRulesApi.create(data);
      showSuccess('Forwarding rule created successfully');
      setIsModalOpen(false);
      loadRules();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create rule');
    }
  };

  const handleUpdate = async (data: CreateForwardingRuleDto) => {
    if (!editingRule) return;
    try {
      await forwardingRulesApi.update(editingRule.id, data);
      showSuccess('Forwarding rule updated successfully');
      setIsModalOpen(false);
      setEditingRule(null);
      loadRules();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update rule');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this forwarding rule?')) {
      return;
    }
    try {
      setActionLoading(id);
      await forwardingRulesApi.delete(id);
      showSuccess('Forwarding rule deleted successfully');
      loadRules();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete rule');
    } finally {
      setActionLoading(null);
    }
  };

  const handleStart = async (id: string) => {
    try {
      setActionLoading(id);
      await forwardingRulesApi.start(id);
      showSuccess('Forwarding rule started successfully');
      loadRules();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start rule');
    } finally {
      setActionLoading(null);
    }
  };

  const handleStop = async (id: string) => {
    try {
      setActionLoading(id);
      await forwardingRulesApi.stop(id);
      showSuccess('Forwarding rule stopped successfully');
      loadRules();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to stop rule');
    } finally {
      setActionLoading(null);
    }
  };

  const openCreateModal = () => {
    setEditingRule(null);
    setIsModalOpen(true);
  };

  const openEditModal = (rule: ForwardingRule) => {
    setEditingRule(rule);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingRule(null);
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      RUNNING: { bg: '#dcfce7', color: '#166534' },
      STOPPED: { bg: '#f3f4f6', color: '#4b5563' },
      ERROR: { bg: '#fee2e2', color: '#991b1b' },
    };
    const style = colors[status as keyof typeof colors] || colors.STOPPED;
    return (
      <span style={{ ...styles.badge, backgroundColor: style.bg, color: style.color }}>
        {status}
      </span>
    );
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Forwarding Rules</h1>
          <p style={styles.subtitle}>Manage your port forwarding rules</p>
        </div>
        <button onClick={openCreateModal} style={styles.createButton}>
          + Create Rule
        </button>
      </div>

      {successMessage && (
        <div style={styles.successAlert}>
          {successMessage}
        </div>
      )}

      {error && (
        <div style={styles.errorAlert}>
          {error}
          <button onClick={() => setError(null)} style={styles.alertCloseButton}>×</button>
        </div>
      )}

      {loading ? (
        <div style={styles.loading}>Loading forwarding rules...</div>
      ) : rules.length === 0 ? (
        <div style={styles.emptyState}>
          <p style={styles.emptyText}>No forwarding rules yet</p>
          <p style={styles.emptySubtext}>Create your first rule to get started</p>
          <button onClick={openCreateModal} style={styles.emptyButton}>
            Create First Rule
          </button>
        </div>
      ) : (
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.tableHeader}>Name</th>
                <th style={styles.tableHeader}>Source</th>
                <th style={styles.tableHeader}>Destination</th>
                <th style={styles.tableHeader}>Protocol</th>
                <th style={styles.tableHeader}>Status</th>
                <th style={styles.tableHeader}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rules.map((rule) => (
                <tr key={rule.id} style={styles.tableRow}>
                  <td style={styles.tableCell}>
                    <div style={styles.ruleName}>{rule.name}</div>
                    {rule.description && (
                      <div style={styles.ruleDescription}>{rule.description}</div>
                    )}
                  </td>
                  <td style={styles.tableCell}>
                    {rule.sourceHost}:{rule.sourcePort}
                  </td>
                  <td style={styles.tableCell}>
                    {rule.destHost}:{rule.destPort}
                  </td>
                  <td style={styles.tableCell}>
                    <span style={styles.protocolBadge}>{rule.protocol}</span>
                  </td>
                  <td style={styles.tableCell}>
                    {getStatusBadge(rule.status)}
                  </td>
                  <td style={styles.tableCell}>
                    <div style={styles.actionButtons}>
                      {rule.enabled ? (
                        <button
                          onClick={() => handleStop(rule.id)}
                          disabled={actionLoading === rule.id}
                          style={styles.stopButton}
                        >
                          {actionLoading === rule.id ? '...' : 'Stop'}
                        </button>
                      ) : (
                        <button
                          onClick={() => handleStart(rule.id)}
                          disabled={actionLoading === rule.id}
                          style={styles.startButton}
                        >
                          {actionLoading === rule.id ? '...' : 'Start'}
                        </button>
                      )}
                      <button
                        onClick={() => openEditModal(rule)}
                        disabled={rule.enabled || actionLoading === rule.id}
                        style={rule.enabled ? styles.editButtonDisabled : styles.editButton}
                        title={rule.enabled ? 'Stop the rule before editing' : 'Edit rule'}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(rule.id)}
                        disabled={rule.enabled || actionLoading === rule.id}
                        style={rule.enabled ? styles.deleteButtonDisabled : styles.deleteButton}
                        title={rule.enabled ? 'Stop the rule before deleting' : 'Delete rule'}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingRule ? 'Edit Forwarding Rule' : 'Create Forwarding Rule'}
      >
        <ForwardingRuleForm
          rule={editingRule}
          onSubmit={editingRule ? handleUpdate : handleCreate}
          onCancel={closeModal}
        />
      </Modal>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    padding: '2rem',
    maxWidth: '1400px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '2rem',
    fontWeight: '700',
    margin: '0 0 0.5rem 0',
    color: '#111827',
  },
  subtitle: {
    fontSize: '1rem',
    color: '#6b7280',
    margin: 0,
  },
  createButton: {
    padding: '0.625rem 1.25rem',
    backgroundColor: '#2563eb',
    color: 'white',
    border: 'none',
    borderRadius: '0.375rem',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  successAlert: {
    padding: '0.75rem 1rem',
    backgroundColor: '#dcfce7',
    color: '#166534',
    borderRadius: '0.375rem',
    marginBottom: '1rem',
    fontSize: '0.875rem',
  },
  errorAlert: {
    padding: '0.75rem 1rem',
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    borderRadius: '0.375rem',
    marginBottom: '1rem',
    fontSize: '0.875rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  alertCloseButton: {
    background: 'none',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
    color: 'inherit',
    padding: 0,
  },
  loading: {
    textAlign: 'center',
    padding: '3rem',
    color: '#6b7280',
  },
  emptyState: {
    textAlign: 'center',
    padding: '3rem',
    backgroundColor: '#f9fafb',
    borderRadius: '0.5rem',
  },
  emptyText: {
    fontSize: '1.125rem',
    fontWeight: '500',
    color: '#374151',
    margin: '0 0 0.5rem 0',
  },
  emptySubtext: {
    fontSize: '0.875rem',
    color: '#6b7280',
    margin: '0 0 1.5rem 0',
  },
  emptyButton: {
    padding: '0.625rem 1.25rem',
    backgroundColor: '#2563eb',
    color: 'white',
    border: 'none',
    borderRadius: '0.375rem',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
  },
  tableContainer: {
    backgroundColor: 'white',
    borderRadius: '0.5rem',
    overflow: 'hidden',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  tableHeaderRow: {
    backgroundColor: '#f9fafb',
  },
  tableHeader: {
    padding: '0.75rem 1rem',
    textAlign: 'left',
    fontSize: '0.75rem',
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  tableRow: {
    borderTop: '1px solid #e5e7eb',
  },
  tableCell: {
    padding: '1rem',
    fontSize: '0.875rem',
    color: '#374151',
  },
  ruleName: {
    fontWeight: '500',
    color: '#111827',
  },
  ruleDescription: {
    fontSize: '0.75rem',
    color: '#6b7280',
    marginTop: '0.25rem',
  },
  badge: {
    padding: '0.25rem 0.625rem',
    borderRadius: '9999px',
    fontSize: '0.75rem',
    fontWeight: '500',
    display: 'inline-block',
  },
  protocolBadge: {
    padding: '0.25rem 0.5rem',
    backgroundColor: '#e0e7ff',
    color: '#3730a3',
    borderRadius: '0.25rem',
    fontSize: '0.75rem',
    fontWeight: '500',
    display: 'inline-block',
  },
  actionButtons: {
    display: 'flex',
    gap: '0.5rem',
  },
  startButton: {
    padding: '0.375rem 0.75rem',
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: '0.25rem',
    fontSize: '0.75rem',
    fontWeight: '500',
    cursor: 'pointer',
  },
  stopButton: {
    padding: '0.375rem 0.75rem',
    backgroundColor: '#ef4444',
    color: 'white',
    border: 'none',
    borderRadius: '0.25rem',
    fontSize: '0.75rem',
    fontWeight: '500',
    cursor: 'pointer',
  },
  editButton: {
    padding: '0.375rem 0.75rem',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '0.25rem',
    fontSize: '0.75rem',
    fontWeight: '500',
    cursor: 'pointer',
  },
  editButtonDisabled: {
    padding: '0.375rem 0.75rem',
    backgroundColor: '#d1d5db',
    color: '#9ca3af',
    border: 'none',
    borderRadius: '0.25rem',
    fontSize: '0.75rem',
    fontWeight: '500',
    cursor: 'not-allowed',
  },
  deleteButton: {
    padding: '0.375rem 0.75rem',
    backgroundColor: 'white',
    color: '#ef4444',
    border: '1px solid #fecaca',
    borderRadius: '0.25rem',
    fontSize: '0.75rem',
    fontWeight: '500',
    cursor: 'pointer',
  },
  deleteButtonDisabled: {
    padding: '0.375rem 0.75rem',
    backgroundColor: '#f9fafb',
    color: '#d1d5db',
    border: '1px solid #e5e7eb',
    borderRadius: '0.25rem',
    fontSize: '0.75rem',
    fontWeight: '500',
    cursor: 'not-allowed',
  },
};
