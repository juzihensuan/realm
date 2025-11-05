import { useState, useEffect } from 'react';
import { ForwardingRule, CreateForwardingRuleDto, Protocol } from '../types/forwardingRule';

interface ForwardingRuleFormProps {
  rule?: ForwardingRule | null;
  onSubmit: (data: CreateForwardingRuleDto) => Promise<void>;
  onCancel: () => void;
}

export default function ForwardingRuleForm({ rule, onSubmit, onCancel }: ForwardingRuleFormProps) {
  const [formData, setFormData] = useState<CreateForwardingRuleDto>({
    name: '',
    description: '',
    sourceHost: '',
    sourcePort: 0,
    destHost: '',
    destPort: 0,
    protocol: 'TCP',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (rule) {
      setFormData({
        name: rule.name,
        description: rule.description || '',
        sourceHost: rule.sourceHost,
        sourcePort: rule.sourcePort,
        destHost: rule.destHost,
        destPort: rule.destPort,
        protocol: rule.protocol,
      });
    }
  }, [rule]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!formData.sourceHost.trim()) {
      newErrors.sourceHost = 'Source host is required';
    }
    if (formData.sourcePort < 1 || formData.sourcePort > 65535) {
      newErrors.sourcePort = 'Port must be between 1 and 65535';
    }
    if (!formData.destHost.trim()) {
      newErrors.destHost = 'Destination host is required';
    }
    if (formData.destPort < 1 || formData.destPort > 65535) {
      newErrors.destPort = 'Port must be between 1 and 65535';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <div style={styles.formGroup}>
        <label style={styles.label}>
          Name *
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            style={errors.name ? { ...styles.input, ...styles.inputError } : styles.input}
            disabled={loading}
          />
        </label>
        {errors.name && <span style={styles.error}>{errors.name}</span>}
      </div>

      <div style={styles.formGroup}>
        <label style={styles.label}>
          Description
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            style={styles.textarea}
            rows={3}
            disabled={loading}
          />
        </label>
      </div>

      <div style={styles.row}>
        <div style={styles.formGroup}>
          <label style={styles.label}>
            Source Host *
            <input
              type="text"
              value={formData.sourceHost}
              onChange={(e) => setFormData({ ...formData, sourceHost: e.target.value })}
              placeholder="0.0.0.0"
              style={errors.sourceHost ? { ...styles.input, ...styles.inputError } : styles.input}
              disabled={loading}
            />
          </label>
          {errors.sourceHost && <span style={styles.error}>{errors.sourceHost}</span>}
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>
            Source Port *
            <input
              type="number"
              value={formData.sourcePort || ''}
              onChange={(e) => setFormData({ ...formData, sourcePort: parseInt(e.target.value) || 0 })}
              min={1}
              max={65535}
              style={errors.sourcePort ? { ...styles.input, ...styles.inputError } : styles.input}
              disabled={loading}
            />
          </label>
          {errors.sourcePort && <span style={styles.error}>{errors.sourcePort}</span>}
        </div>
      </div>

      <div style={styles.row}>
        <div style={styles.formGroup}>
          <label style={styles.label}>
            Destination Host *
            <input
              type="text"
              value={formData.destHost}
              onChange={(e) => setFormData({ ...formData, destHost: e.target.value })}
              placeholder="example.com"
              style={errors.destHost ? { ...styles.input, ...styles.inputError } : styles.input}
              disabled={loading}
            />
          </label>
          {errors.destHost && <span style={styles.error}>{errors.destHost}</span>}
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>
            Destination Port *
            <input
              type="number"
              value={formData.destPort || ''}
              onChange={(e) => setFormData({ ...formData, destPort: parseInt(e.target.value) || 0 })}
              min={1}
              max={65535}
              style={errors.destPort ? { ...styles.input, ...styles.inputError } : styles.input}
              disabled={loading}
            />
          </label>
          {errors.destPort && <span style={styles.error}>{errors.destPort}</span>}
        </div>
      </div>

      <div style={styles.formGroup}>
        <label style={styles.label}>
          Protocol *
          <select
            value={formData.protocol}
            onChange={(e) => setFormData({ ...formData, protocol: e.target.value as Protocol })}
            style={styles.input}
            disabled={loading}
          >
            <option value="TCP">TCP</option>
            <option value="UDP">UDP</option>
            <option value="BOTH">Both</option>
          </select>
        </label>
      </div>

      <div style={styles.buttonGroup}>
        <button type="button" onClick={onCancel} style={styles.cancelButton} disabled={loading}>
          Cancel
        </button>
        <button type="submit" style={styles.submitButton} disabled={loading}>
          {loading ? 'Saving...' : rule ? 'Update Rule' : 'Create Rule'}
        </button>
      </div>
    </form>
  );
}

const styles: Record<string, React.CSSProperties> = {
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
    flex: 1,
  },
  label: {
    fontSize: '0.875rem',
    fontWeight: '500',
    color: '#374151',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  input: {
    padding: '0.5rem',
    border: '1px solid #d1d5db',
    borderRadius: '0.375rem',
    fontSize: '0.875rem',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  inputError: {
    borderColor: '#ef4444',
  },
  textarea: {
    padding: '0.5rem',
    border: '1px solid #d1d5db',
    borderRadius: '0.375rem',
    fontSize: '0.875rem',
    outline: 'none',
    resize: 'vertical',
    fontFamily: 'inherit',
  },
  error: {
    color: '#ef4444',
    fontSize: '0.75rem',
  },
  row: {
    display: 'flex',
    gap: '1rem',
  },
  buttonGroup: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.5rem',
    marginTop: '1rem',
  },
  cancelButton: {
    padding: '0.5rem 1rem',
    border: '1px solid #d1d5db',
    borderRadius: '0.375rem',
    background: 'white',
    cursor: 'pointer',
    fontSize: '0.875rem',
    fontWeight: '500',
  },
  submitButton: {
    padding: '0.5rem 1rem',
    border: 'none',
    borderRadius: '0.375rem',
    background: '#2563eb',
    color: 'white',
    cursor: 'pointer',
    fontSize: '0.875rem',
    fontWeight: '500',
  },
};
