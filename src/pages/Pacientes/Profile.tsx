import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  User, 
  ClipboardList, 
  Apple, 
  Plus, 
  Calendar, 
  ArrowLeft, 
  Save, 
  CheckCircle2,
  Clock,
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import Sidebar from '../../components/Sidebar';
import WeightChart from '../../components/WeightChart';
import ConsultationModal from '../../components/ConsultationModal';

type MainSection = 'dados' | 'consultas' | 'planos';
type SubTab = 'pessoal' | 'clinico' | 'habitos';

const Profile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [activeSection, setActiveSection] = useState<MainSection>('dados');
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('pessoal');
  const [patient, setPatient] = useState<any>(null);
  const [consultations, setConsultations] = useState<any[]>([]);
  const [mealPlans, setMealPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Options (from NewPatient)
  const objetivosOptions = ['Emagrecer', 'Ganhar massa', 'Controlar diabetes', 'Saúde geral', 'Performance esportiva', 'Reeducação alimentar'];
  const atividadeOptions = ['Sedentário', 'Levemente ativo', 'Moderadamente ativo', 'Muito ativo', 'Extremamente ativo'];
  const patologiasOptions = ['Diabetes', 'Hipertensão', 'Hipotireoidismo', 'Hipertireoidismo', 'Síndrome do ovário policístico', 'Doença celíaca', 'Colesterol alto'];
  const restricoesOptions = ['Lactose', 'Glúten', 'Açúcar', 'Carne vermelha', 'Frutos do mar'];
  const alergiasOptions = ['Amendoim', 'Leite', 'Ovo', 'Soja', 'Trigo', 'Frutos do mar'];

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [patientRes, consultationsRes, plansRes] = await Promise.all([
        supabase.from('pacientes').select('*').eq('id', id).single(),
        supabase.from('consultas').select('*').eq('id_paciente', id).order('data_consulta', { ascending: false }),
        // Check column name - based on list_tables it was 'paciente_id' in consultations, but let me double check
      ]);
      
      // Rectifying column names based on list_tables output earlier:
      // public.consultas: paciente_id
      // public.planos_alimentares: paciente_id
      
      const { data: pData } = await supabase.from('pacientes').select('*').eq('id', id).single();
      const { data: cData } = await supabase.from('consultas').select('*').eq('paciente_id', id).order('data_consulta', { ascending: false });
      const { data: mData } = await supabase.from('planos_alimentares').select('*').eq('paciente_id', id).order('created_at', { ascending: false });

      if (pData) setPatient(pData);
      if (cData) setConsultations(cData);
      if (mData) setMealPlans(mData);
    } catch (error) {
      console.error('Erro ao buscar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('pacientes')
        .update(patient)
        .eq('id', id);

      if (error) throw error;
      
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar alterações.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleOption = (field: string, val: string) => {
    const current = patient[field] || [];
    let updated;
    if (val === 'Nenhum') {
      updated = ['Nenhum'];
    } else {
      const filtered = current.filter((i: string) => i !== 'Nenhum');
      if (filtered.includes(val)) {
        updated = filtered.filter((i: string) => i !== val);
      } else {
        updated = [...filtered, val];
      }
    }
    setPatient({ ...patient, [field]: updated });
  };

  const imc = useMemo(() => {
    if (!patient?.peso_inicial || !patient?.altura) return '0.00';
    const heightM = patient.altura / 100;
    return (patient.peso_inicial / (heightM * heightM)).toFixed(2);
  }, [patient?.peso_inicial, patient?.altura]);

  const age = useMemo(() => {
    if (!patient?.data_nascimento) return null;
    const today = new Date();
    const birthDate = new Date(patient.data_nascimento);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }, [patient?.data_nascimento]);

  if (loading) {
    return (
      <div className="layout-container">
        <Sidebar />
        <main className="main-content">
          <div className="empty-message">Carregando dados do paciente...</div>
        </main>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="layout-container">
        <Sidebar />
        <main className="main-content">
          <div className="empty-message">Paciente não encontrado.</div>
          <Link to="/pacientes" className="btn-secondary">Voltar para a lista</Link>
        </main>
      </div>
    );
  }

  return (
    <div className="layout-container">
      <Sidebar />
      <main className="main-content">
        <div className="page-header" style={{ marginBottom: '1.5rem' }}>
          <div>
            <Link to="/pacientes" className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', marginBottom: '1rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <ArrowLeft size={16} /> Voltar
            </Link>
            <h1 className="page-title" style={{ marginBottom: 0 }}>{patient.nome}</h1>
          </div>
          {activeSection === 'dados' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {showSuccess && (
                <span className="success-badge" style={{ marginBottom: 0 }}>
                  <CheckCircle2 size={16} /> Alterações salvas!
                </span>
              )}
              <button className="btn-primary" onClick={handleSave} disabled={saving}>
                <Save size={18} /> {saving ? 'Salvando...' : 'Salvar alterações'}
              </button>
            </div>
          )}
          {activeSection === 'consultas' && (
            <button className="btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={18} /> Nova Consulta
            </button>
          )}
        </div>

        {/* Main Navigation Tabs */}
        <nav className="profile-nav">
          <div 
            className={`profile-nav-item ${activeSection === 'dados' ? 'active' : ''}`}
            onClick={() => setActiveSection('dados')}
          >
            <User size={20} /> Dados do Paciente
          </div>
          <div 
            className={`profile-nav-item ${activeSection === 'consultas' ? 'active' : ''}`}
            onClick={() => setActiveSection('consultas')}
          >
            <ClipboardList size={20} /> Consultas
          </div>
          <div 
            className={`profile-nav-item ${activeSection === 'planos' ? 'active' : ''}`}
            onClick={() => setActiveSection('planos')}
          >
            <Apple size={20} /> Planos Alimentares
          </div>
        </nav>

        {/* Section: DADOS */}
        {activeSection === 'dados' && (
          <div className="section-card">
            <div className="tabs-header">
              <button className={`tab-btn ${activeSubTab === 'pessoal' ? 'active' : ''}`} onClick={() => setActiveSubTab('pessoal')}>1. Pessoal</button>
              <button className={`tab-btn ${activeSubTab === 'clinico' ? 'active' : ''}`} onClick={() => setActiveSubTab('clinico')}>2. Clínico</button>
              <button className={`tab-btn ${activeSubTab === 'habitos' ? 'active' : ''}`} onClick={() => setActiveSubTab('habitos')}>3. Hábitos</button>
            </div>

            <div className="form-content">
              {activeSubTab === 'pessoal' && (
                <div className="form-section">
                  <div className="form-group full-width">
                    <label>Nome Completo</label>
                    <input type="text" value={patient.nome} onChange={e => setPatient({...patient, nome: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Data de Nascimento</label>
                    <input type="date" value={patient.data_nascimento || ''} onChange={e => setPatient({...patient, data_nascimento: e.target.value})} />
                    {age !== null && <span className="calc-display" style={{ marginTop: '5px' }}>{age} anos</span>}
                  </div>
                  <div className="form-group">
                    <label>Sexo</label>
                    <select value={patient.sexo || ''} onChange={e => setPatient({...patient, sexo: e.target.value})}>
                      <option value="">Selecione</option>
                      <option value="Feminino">Feminino</option>
                      <option value="Masculino">Masculino</option>
                      <option value="Outro">Outro</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Telefone</label>
                    <input type="tel" value={patient.telefone || ''} onChange={e => setPatient({...patient, telefone: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>WhatsApp</label>
                    <input type="tel" value={patient.whatsapp || ''} onChange={e => setPatient({...patient, whatsapp: e.target.value})} />
                  </div>
                  <div className="form-group full-width">
                    <label>Email</label>
                    <input type="email" value={patient.email || ''} onChange={e => setPatient({...patient, email: e.target.value})} />
                  </div>
                </div>
              )}

              {activeSubTab === 'clinico' && (
                <div className="form-section">
                  <div className="form-group">
                    <label>Peso Inicial (kg)</label>
                    <input type="number" step="0.1" value={patient.peso_inicial || ''} onChange={e => setPatient({...patient, peso_inicial: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Altura (cm)</label>
                    <input type="number" value={patient.altura || ''} onChange={e => setPatient({...patient, altura: e.target.value})} />
                  </div>
                  <div className="form-group full-width">
                    <label>IMC (Calculado)</label>
                    <div className="calc-display">{imc} kg/m²</div>
                  </div>
                  
                  <div className="form-group full-width">
                    <label>Objetivos</label>
                    <div className="checkbox-group">
                      {objetivosOptions.map(opt => (
                        <div key={opt} className={`checkbox-item ${(patient.objetivos || []).includes(opt) ? 'selected' : ''}`} onClick={() => handleToggleOption('objetivos', opt)}>
                          {opt}
                        </div>
                      ))}
                    </div>
                    <input type="text" value={patient.objetivo_texto || ''} onChange={e => setPatient({...patient, objetivo_texto: e.target.value})} placeholder="Outro objetivo ou observação..." style={{ marginTop: '10px' }} />
                  </div>

                  <div className="form-group full-width">
                    <label>Nível de Atividade Física</label>
                    <select value={patient.nivel_atividade || ''} onChange={e => setPatient({...patient, nivel_atividade: e.target.value})}>
                      <option value="">Selecione</option>
                      {atividadeOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </div>

                  <div className="form-group full-width">
                    <label>Patologias</label>
                    <div className="checkbox-group">
                      <div className={`checkbox-item ${(patient.patologias || []).includes('Nenhum') ? 'selected' : ''}`} onClick={() => handleToggleOption('patologias', 'Nenhum')}>Nenhum</div>
                      {patologiasOptions.map(opt => (
                        <div key={opt} className={`checkbox-item ${(patient.patologias || []).includes(opt) ? 'selected' : ''}`} onClick={() => handleToggleOption('patologias', opt)}>
                          {opt}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="form-group full-width">
                    <label>Medicamentos</label>
                    <textarea value={patient.medicamentos || ''} onChange={e => setPatient({...patient, medicamentos: e.target.value})} rows={2} />
                  </div>
                  <div className="form-group full-width">
                    <label>Suplementos</label>
                    <textarea value={patient.suplementos || ''} onChange={e => setPatient({...patient, suplementos: e.target.value})} rows={2} />
                  </div>
                </div>
              )}

              {activeSubTab === 'habitos' && (
                <div className="form-section">
                  <div className="form-group">
                    <label>Refeições por dia</label>
                    <input type="number" value={patient.refeicoes_por_dia || ''} onChange={e => setPatient({...patient, refeicoes_por_dia: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Água por dia (litros)</label>
                    <input type="number" step="0.1" value={patient.litros_agua || ''} onChange={e => setPatient({...patient, litros_agua: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Horário que acorda</label>
                    <input type="text" value={patient.horario_acorda || ''} onChange={e => setPatient({...patient, horario_acorda: e.target.value})} placeholder="06:00" />
                  </div>
                  <div className="form-group">
                    <label>Horário que dorme</label>
                    <input type="text" value={patient.horario_dorme || ''} onChange={e => setPatient({...patient, horario_dorme: e.target.value})} placeholder="22:00" />
                  </div>
                  <div className="form-group full-width">
                    <label>Pratica atividade física?</label>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                      <input type="checkbox" checked={patient.atividade_fisica || false} onChange={e => setPatient({...patient, atividade_fisica: e.target.checked})} style={{ width: '20px', height: '20px' }} />
                      <span>Sim</span>
                    </div>
                    {patient.atividade_fisica && (
                      <textarea 
                        placeholder="Qual atividade e frequência semanal?" 
                        value={patient.atividade_fisica_descricao || ''} 
                        onChange={e => setPatient({...patient, atividade_fisica_descricao: e.target.value})} 
                        style={{ marginTop: '10px' }}
                      />
                    )}
                  </div>
                  <div className="form-group full-width">
                    <label>Observações Gerais</label>
                    <textarea value={patient.observacoes || ''} onChange={e => setPatient({...patient, observacoes: e.target.value})} rows={4} />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Section: CONSULTAS */}
        {activeSection === 'consultas' && (
          <>
            <div className="section-card">
              <h3 className="section-title"><TrendingUp size={20} color="#2e7d32" /> Evolução de Peso</h3>
              <WeightChart consultations={consultations} />
            </div>

            <div className="section-card">
              <h3 className="section-title"><Clock size={20} color="#2e7d32" /> Histórico de Consultas</h3>
              {consultations.length === 0 ? (
                <div className="empty-message">Nenhuma consulta registrada ainda.</div>
              ) : (
                <div className="consultations-list">
                  {consultations.map(c => (
                    <div key={c.id} className="consultation-item">
                      <div className="consultation-header">
                        <span className="consultation-date">
                          {new Date(c.data_consulta).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}
                        </span>
                        {c.proximo_retorno && (
                          <span className="stat-label" style={{ color: '#666' }}>
                            Próximo retorno: {new Date(c.proximo_retorno).toLocaleDateString('pt-BR')}
                          </span>
                        )}
                      </div>
                      <div className="consultation-stats">
                        <div className="stat-item">
                          <span className="stat-label">Peso</span>
                          <span className="stat-value">{c.peso} kg</span>
                        </div>
                        <div className="stat-item">
                          <span className="stat-label">Cintura</span>
                          <span className="stat-value">{c.cintura ? `${c.cintura} cm` : '-'}</span>
                        </div>
                        <div className="stat-item">
                          <span className="stat-label">Quadril</span>
                          <span className="stat-value">{c.quadril ? `${c.quadril} cm` : '-'}</span>
                        </div>
                        <div className="stat-item">
                          <span className="stat-label">% Gordura</span>
                          <span className="stat-value">{c.percentual_gordura ? `${c.percentual_gordura}%` : '-'}</span>
                        </div>
                      </div>
                      {c.observacoes && (
                        <div className="consultation-notes">
                          <strong>Observações:</strong> {c.observacoes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* Section: PLANOS */}
        {activeSection === 'planos' && (
          <div className="section-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h3 className="section-title" style={{ marginBottom: 0 }}><Apple size={20} color="#2e7d32" /> Planos Alimentares</h3>
              <button className="btn-primary" disabled>
                Gerar Plano Alimentar
              </button>
            </div>

            {mealPlans.length === 0 ? (
              <div className="empty-message">Nenhum plano alimentar gerado ainda.</div>
            ) : (
              <div className="meal-plans-list">
                {mealPlans.map(plan => (
                  <div key={plan.id} className="meal-plan-card" onClick={() => alert('Visualização do plano em desenvolvimento')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div style={{ background: '#e8f5e9', padding: '0.8rem', borderRadius: '8px' }}>
                        <Calendar size={24} color="#2e7d32" />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700 }}>Plano Alimentar</div>
                        <div style={{ fontSize: '0.9rem', color: '#888' }}>
                          Gerado em {new Date(plan.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                    <ChevronRight size={20} color="#ccc" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {showModal && (
          <ConsultationModal 
            pacienteId={id!} 
            onClose={() => setShowModal(false)} 
            onSuccess={() => {
              setShowModal(false);
              fetchData();
            }}
          />
        )}
      </main>
    </div>
  );
};

export default Profile;
