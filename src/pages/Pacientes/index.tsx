import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import Sidebar from '../../components/Sidebar';

interface Patient {
  id: string;
  nome: string;
  objetivos: string[];
  objetivo_texto?: string;
  last_consultation?: string;
}

const Pacientes: React.FC = () => {
  const { user } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchPatients();
    }
  }, [user]);

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('pacientes')
        .select(`
          id, 
          nome, 
          objetivos, 
          objetivo_texto,
          consultas (
            data_consulta
          )
        `)
        .eq('nutricionista_id', user?.id)
        .order('nome');

      if (error) throw error;

      const formattedData = data.map((p: any) => {
        const sortedConsultas = p.consultas?.sort((a: any, b: any) => 
          new Date(b.data_consulta).getTime() - new Date(a.data_consulta).getTime()
        );
        return {
          ...p,
          last_consultation: sortedConsultas?.[0]?.data_consulta
        };
      });

      setPatients(formattedData);
    } catch (error) {
      console.error('Error fetching patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPatients = patients.filter(p => 
    p.nome.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="layout-container">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">Pacientes</h1>
          <Link to="/pacientes/novo" className="btn-primary">
            + Novo Paciente
          </Link>
        </div>

        <div className="search-container">
          <input 
            type="text" 
            placeholder="Buscar paciente por nome..." 
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="patients-table-container" style={{ marginTop: '2rem' }}>
          {loading ? (
            <div style={{ padding: '2rem' }}>Carregando pacientes...</div>
          ) : filteredPatients.length > 0 ? (
            <table className="patients-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Objetivo</th>
                  <th>Última Consulta</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map(patient => (
                  <tr key={patient.id} onClick={() => navigate(`/pacientes/${patient.id}`)}>
                    <td style={{ fontWeight: 600 }}>{patient.nome}</td>
                    <td>{patient.objetivos?.join(', ') || patient.objetivo_texto || 'Não informado'}</td>
                    <td>{patient.last_consultation ? new Date(patient.last_consultation).toLocaleDateString('pt-BR') : 'Nenhuma'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#888' }}>
              {search ? 'Nenhum paciente encontrado para esta busca.' : 'Nenhum paciente cadastrado ainda.'}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Pacientes;
