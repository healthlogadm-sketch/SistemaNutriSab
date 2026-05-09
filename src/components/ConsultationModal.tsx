import React, { useState } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface ConsultationModalProps {
  pacienteId: string;
  onClose: () => void;
  onSuccess: () => void;
}

const ConsultationModal: React.FC<ConsultationModalProps> = ({ pacienteId, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    data_consulta: new Date().toISOString().split('T')[0],
    peso: '',
    cintura: '',
    quadril: '',
    percentual_gordura: '',
    observacoes: '',
    proximo_retorno: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .from('consultas')
        .insert([{
          paciente_id: pacienteId,
          data_consulta: formData.data_consulta,
          peso: parseFloat(formData.peso) || null,
          cintura: parseFloat(formData.cintura) || null,
          quadril: parseFloat(formData.quadril) || null,
          percentual_gordura: parseFloat(formData.percentual_gordura) || null,
          observacoes: formData.observacoes || null,
          proximo_retorno: formData.proximo_retorno || null,
        }]);

      if (error) throw error;
      onSuccess();
    } catch (error) {
      console.error('Erro ao salvar consulta:', error);
      alert('Erro ao salvar consulta. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Nova Consulta</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-section" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="form-group">
              <label>Data da Consulta *</label>
              <input 
                type="date" 
                value={formData.data_consulta} 
                onChange={e => setFormData({...formData, data_consulta: e.target.value})}
                required 
              />
            </div>
            <div className="form-group">
              <label>Peso Atual (kg) *</label>
              <input 
                type="number" 
                step="0.1" 
                value={formData.peso} 
                onChange={e => setFormData({...formData, peso: e.target.value})}
                placeholder="0.0"
                required 
              />
            </div>
            <div className="form-group">
              <label>Cintura (cm)</label>
              <input 
                type="number" 
                step="0.1" 
                value={formData.cintura} 
                onChange={e => setFormData({...formData, cintura: e.target.value})}
                placeholder="0.0"
              />
            </div>
            <div className="form-group">
              <label>Quadril (cm)</label>
              <input 
                type="number" 
                step="0.1" 
                value={formData.quadril} 
                onChange={e => setFormData({...formData, quadril: e.target.value})}
                placeholder="0.0"
              />
            </div>
            <div className="form-group">
              <label>% de Gordura</label>
              <input 
                type="number" 
                step="0.1" 
                value={formData.percentual_gordura} 
                onChange={e => setFormData({...formData, percentual_gordura: e.target.value})}
                placeholder="0.0"
              />
            </div>
            <div className="form-group">
              <label>Próximo Retorno</label>
              <input 
                type="date" 
                value={formData.proximo_retorno} 
                onChange={e => setFormData({...formData, proximo_retorno: e.target.value})}
              />
            </div>
            <div className="form-group full-width">
              <label>Observações</label>
              <textarea 
                rows={3} 
                value={formData.observacoes} 
                onChange={e => setFormData({...formData, observacoes: e.target.value})}
                placeholder="Notas sobre a evolução do paciente..."
              />
            </div>
          </div>

          <div className="form-actions" style={{ marginTop: '1rem' }}>
            <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar consulta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ConsultationModal;
