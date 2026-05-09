import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import Sidebar from '../../components/Sidebar';

type Tab = 'pessoal' | 'clinico' | 'habitos';

const NewPatient: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('pessoal');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    // Pessoal
    nome: '',
    data_nascimento: '',
    sexo: '',
    telefone: '',
    whatsapp: '',
    email: '',
    // Clinico
    peso_inicial: '',
    altura: '',
    objetivos: [] as string[],
    objetivo_texto: '',
    nivel_atividade: '',
    patologias: [] as string[],
    patologias_outro: '',
    restricoes_alimentares: [] as string[],
    restricoes_outro: '',
    alergias: [] as string[],
    alergias_outro: '',
    medicamentos: '',
    suplementos: '',
    // Habitos
    refeicoes_por_dia: '',
    horario_acorda: '',
    horario_dorme: '',
    litros_agua: '',
    atividade_fisica: false,
    atividade_fisica_descricao: '',
    observacoes: '',
  });

  // Options
  const objetivosOptions = ['Emagrecer', 'Ganhar massa', 'Controlar diabetes', 'Saúde geral', 'Performance esportiva', 'Reeducação alimentar'];
  const atividadeOptions = ['Sedentário', 'Levemente ativo', 'Moderadamente ativo', 'Muito ativo', 'Extremamente ativo'];
  const patologiasOptions = ['Diabetes', 'Hipertensão', 'Hipotireoidismo', 'Hipertireoidismo', 'Síndrome do ovário policístico', 'Doença celíaca', 'Colesterol alto'];
  const restricoesOptions = ['Lactose', 'Glúten', 'Açúcar', 'Carne vermelha', 'Frutos do mar'];
  const alergiasOptions = ['Amendoim', 'Leite', 'Ovo', 'Soja', 'Trigo', 'Frutos do mar'];

  // Calculations
  const age = useMemo(() => {
    if (!formData.data_nascimento) return null;
    const today = new Date();
    const birthDate = new Date(formData.data_nascimento);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }, [formData.data_nascimento]);

  const imc = useMemo(() => {
    const p = parseFloat(formData.peso_inicial);
    const a = parseFloat(formData.altura);
    if (p > 0 && a > 0) {
      const heightM = a / 100;
      return (p / (heightM * heightM)).toFixed(2);
    }
    return '0.00';
  }, [formData.peso_inicial, formData.altura]);

  const formatTimeDisplay = (val: string) => {
    if (!val) return '';
    const clean = val.replace(/\D/g, '');
    if (clean.length === 0) return '';
    const padded = clean.padStart(4, '0');
    const h = padded.slice(-4, -2);
    const m = padded.slice(-2);
    return `${h}:${m}`;
  };

  const handleToggleOption = (field: 'objetivos' | 'patologias' | 'restricoes_alimentares' | 'alergias', val: string) => {
    setFormData(prev => {
      const current = prev[field] as string[];
      if (val === 'Nenhum') {
        return { ...prev, [field]: ['Nenhum'] };
      }
      const filtered = current.filter(i => i !== 'Nenhum');
      if (filtered.includes(val)) {
        return { ...prev, [field]: filtered.filter(i => i !== val) };
      } else {
        return { ...prev, [field]: [...filtered, val] };
      }
    });
  };

  const handleNextStep = () => {
    if (activeTab === 'pessoal') setActiveTab('clinico');
    else if (activeTab === 'clinico') setActiveTab('habitos');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Se não estiver na última aba, não faz nada (submissão bloqueada)
    if (activeTab !== 'habitos') return;

    if (!formData.nome) return;

    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase
        .from('pacientes')
        .insert([{
          nutricionista_id: user?.id,
          nome: formData.nome,
          data_nascimento: formData.data_nascimento || null,
          sexo: formData.sexo || null,
          telefone: formData.telefone || null,
          whatsapp: formData.whatsapp || null,
          email: formData.email || null,
          peso_inicial: parseFloat(formData.peso_inicial) || null,
          altura: parseFloat(formData.altura) || null,
          objetivos: formData.objetivos,
          objetivo_texto: formData.objetivo_texto || null,
          nivel_atividade: formData.nivel_atividade || null,
          patologias: formData.patologias,
          restricoes_alimentares: formData.restricoes_alimentares,
          alergias: formData.alergias,
          medicamentos: formData.medicamentos || null,
          suplementos: formData.suplementos || null,
          refeicoes_por_dia: parseInt(formData.refeicoes_por_dia) || null,
          horario_acorda: formData.horario_acorda ? formatTimeDisplay(formData.horario_acorda) : null,
          horario_dorme: formData.horario_dorme ? formatTimeDisplay(formData.horario_dorme) : null,
          litros_agua: parseFloat(formData.litros_agua) || null,
          atividade_fisica: formData.atividade_fisica,
          atividade_fisica_descricao: formData.atividade_fisica_descricao || null,
          observacoes: formData.observacoes || null,
        }])
        .select()
        .single();

      if (error) throw error;

      alert('Paciente cadastrado com sucesso!');
      navigate(`/pacientes/${data.id}`);
    } catch (err: any) {
      setError(err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="layout-container">
      <Sidebar />
      <main className="main-content">
        <h1 className="page-title">Novo Paciente</h1>

        <div className="tabs-container">
          <div className="tabs-header">
            <button className={`tab-btn ${activeTab === 'pessoal' ? 'active' : ''}`} onClick={() => setActiveTab('pessoal')}>1. Pessoal</button>
            <button className={`tab-btn ${activeTab === 'clinico' ? 'active' : ''}`} onClick={() => setActiveTab('clinico')}>2. Clínico</button>
            <button className={`tab-btn ${activeTab === 'habitos' ? 'active' : ''}`} onClick={() => setActiveTab('habitos')}>3. Hábitos</button>
          </div>

          <form onSubmit={handleSubmit}>
            {error && <div className="error-message">{error}</div>}

            {activeTab === 'pessoal' && (
              <div className="form-section">
                <div className="form-group full-width">
                  <label>Nome Completo *</label>
                  <input type="text" value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} required placeholder="Ex: Maria Silva" />
                </div>
                <div className="form-group">
                  <label>Data de Nascimento</label>
                  <input type="date" value={formData.data_nascimento} onChange={e => setFormData({...formData, data_nascimento: e.target.value})} />
                  {age !== null && <span className="calc-display" style={{ marginTop: '5px' }}>{age} anos</span>}
                </div>
                <div className="form-group">
                  <label>Sexo</label>
                  <select value={formData.sexo} onChange={e => setFormData({...formData, sexo: e.target.value})}>
                    <option value="">Selecione</option>
                    <option value="Feminino">Feminino</option>
                    <option value="Masculino">Masculino</option>
                    <option value="Outro">Outro</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Telefone</label>
                  <input type="tel" value={formData.telefone} onChange={e => setFormData({...formData, telefone: e.target.value})} placeholder="(00) 00000-0000" />
                </div>
                <div className="form-group">
                  <label>WhatsApp</label>
                  <input type="tel" value={formData.whatsapp} onChange={e => setFormData({...formData, whatsapp: e.target.value})} placeholder="(00) 00000-0000" />
                </div>
                <div className="form-group full-width">
                  <label>Email</label>
                  <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="email@exemplo.com" />
                </div>
              </div>
            )}

            {activeTab === 'clinico' && (
              <div className="form-section">
                <div className="form-group">
                  <label>Peso (kg)</label>
                  <input type="number" step="0.1" value={formData.peso_inicial} onChange={e => setFormData({...formData, peso_inicial: e.target.value})} placeholder="0.0" />
                </div>
                <div className="form-group">
                  <label>Altura (cm)</label>
                  <input type="number" value={formData.altura} onChange={e => setFormData({...formData, altura: e.target.value})} placeholder="165" />
                </div>
                <div className="form-group full-width">
                  <label>IMC (Calculado)</label>
                  <div className="calc-display">{imc} kg/m²</div>
                </div>
                
                <div className="form-group full-width">
                  <label>Objetivos</label>
                  <div className="checkbox-group">
                    {objetivosOptions.map(opt => (
                      <div key={opt} className={`checkbox-item ${formData.objetivos.includes(opt) ? 'selected' : ''}`} onClick={() => handleToggleOption('objetivos', opt)}>
                        {opt}
                      </div>
                    ))}
                  </div>
                  <input type="text" value={formData.objetivo_texto} onChange={e => setFormData({...formData, objetivo_texto: e.target.value})} placeholder="Outro objetivo ou observação..." style={{ marginTop: '10px' }} />
                </div>

                <div className="form-group full-width">
                  <label>Nível de Atividade Física</label>
                  <select value={formData.nivel_atividade} onChange={e => setFormData({...formData, nivel_atividade: e.target.value})}>
                    <option value="">Selecione</option>
                    {atividadeOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                </div>

                <div className="form-group full-width">
                  <label>Patologias</label>
                  <div className="checkbox-group">
                    <div className={`checkbox-item ${formData.patologias.includes('Nenhum') ? 'selected' : ''}`} onClick={() => handleToggleOption('patologias', 'Nenhum')}>Nenhum</div>
                    {patologiasOptions.map(opt => (
                      <div key={opt} className={`checkbox-item ${formData.patologias.includes(opt) ? 'selected' : ''}`} onClick={() => handleToggleOption('patologias', opt)}>
                        {opt}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="form-group full-width">
                  <label>Restrições Alimentares</label>
                  <div className="checkbox-group">
                    <div className={`checkbox-item ${formData.restricoes_alimentares.includes('Nenhum') ? 'selected' : ''}`} onClick={() => handleToggleOption('restricoes_alimentares', 'Nenhum')}>Nenhum</div>
                    {restricoesOptions.map(opt => (
                      <div key={opt} className={`checkbox-item ${formData.restricoes_alimentares.includes(opt) ? 'selected' : ''}`} onClick={() => handleToggleOption('restricoes_alimentares', opt)}>
                        {opt}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="form-group full-width">
                  <label>Medicamentos</label>
                  <textarea value={formData.medicamentos} onChange={e => setFormData({...formData, medicamentos: e.target.value})} rows={2} />
                </div>
                <div className="form-group full-width">
                  <label>Suplementos</label>
                  <textarea value={formData.suplementos} onChange={e => setFormData({...formData, suplementos: e.target.value})} rows={2} />
                </div>
              </div>
            )}

            {activeTab === 'habitos' && (
              <div className="form-section">
                <div className="form-group">
                  <label>Refeições por dia</label>
                  <input type="number" value={formData.refeicoes_por_dia} onChange={e => setFormData({...formData, refeicoes_por_dia: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Água por dia (litros)</label>
                  <input type="number" step="0.1" value={formData.litros_agua} onChange={e => setFormData({...formData, litros_agua: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Horário que acorda (ex: 630 para 06:30)</label>
                  <input type="number" value={formData.horario_acorda} onChange={e => setFormData({...formData, horario_acorda: e.target.value})} />
                  {formData.horario_acorda && <span className="calc-display">{formatTimeDisplay(formData.horario_acorda)}</span>}
                </div>
                <div className="form-group">
                  <label>Horário que dorme (ex: 2230 para 22:30)</label>
                  <input type="number" value={formData.horario_dorme} onChange={e => setFormData({...formData, horario_dorme: e.target.value})} />
                  {formData.horario_dorme && <span className="calc-display">{formatTimeDisplay(formData.horario_dorme)}</span>}
                </div>
                <div className="form-group full-width">
                  <label>Pratica atividade física?</label>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <input type="checkbox" checked={formData.atividade_fisica} onChange={e => setFormData({...formData, atividade_fisica: e.target.checked})} style={{ width: '20px', height: '20px' }} />
                    <span>Sim</span>
                  </div>
                  {formData.atividade_fisica && (
                    <textarea 
                      placeholder="Qual atividade e frequência semanal?" 
                      value={formData.atividade_fisica_descricao} 
                      onChange={e => setFormData({...formData, atividade_fisica_descricao: e.target.value})} 
                      style={{ marginTop: '10px' }}
                    />
                  )}
                </div>
                <div className="form-group full-width">
                  <label>Observações Gerais</label>
                  <textarea value={formData.observacoes} onChange={e => setFormData({...formData, observacoes: e.target.value})} rows={4} />
                </div>
              </div>
            )}

            <div className="form-actions">
              <button type="button" className="btn-secondary" onClick={() => navigate('/pacientes')}>Cancelar</button>
              {activeTab !== 'habitos' ? (
                <button type="button" className="btn-primary" onClick={handleNextStep}>Próxima Etapa</button>
              ) : (
                <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Salvando...' : 'Salvar Paciente'}</button>
              )}
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default NewPatient;
