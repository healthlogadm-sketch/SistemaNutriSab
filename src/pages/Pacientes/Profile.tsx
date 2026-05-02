import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import Sidebar from '../../components/Sidebar';

const Profile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatient();
  }, [id]);

  const fetchPatient = async () => {
    const { data, error } = await supabase
      .from('pacientes')
      .select('*')
      .eq('id', id)
      .single();

    if (data) setPatient(data);
    setLoading(false);
  };

  return (
    <div className="layout-container">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">Perfil do Paciente</h1>
          <Link to="/pacientes" className="btn-secondary">Voltar</Link>
        </div>

        {loading ? (
          <div>Carregando...</div>
        ) : patient ? (
          <div className="card">
            <h2>{patient.nome}</h2>
            <div style={{ marginTop: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <p><strong>Email:</strong> {patient.email || 'Não informado'}</p>
                <p><strong>Telefone:</strong> {patient.telefone || 'Não informado'}</p>
                <p><strong>Sexo:</strong> {patient.sexo || 'Não informado'}</p>
              </div>
              <div>
                <p><strong>Objetivos:</strong> {patient.objetivos?.join(', ')}</p>
                <p><strong>IMC:</strong> {patient.peso_inicial && patient.altura ? (patient.peso_inicial / Math.pow(patient.altura/100, 2)).toFixed(2) : 'N/A'}</p>
              </div>
            </div>
            <p style={{ marginTop: '2rem', color: '#666' }}>Prontuário clínico e histórico de consultas em desenvolvimento.</p>
          </div>
        ) : (
          <div>Paciente não encontrado.</div>
        )}
      </main>
    </div>
  );
};

export default Profile;
