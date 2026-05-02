import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import Sidebar from '../../components/Sidebar';
import { Link } from 'react-router-dom';

interface Patient {
  id: string;
  nome: string;
}

interface DashboardData {
  totalPatients: number;
  appointmentsThisWeek: number;
  patientsWithoutFollowup: Patient[];
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData>({
    totalPatients: 0,
    appointmentsThisWeek: 0,
    patientsWithoutFollowup: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Total Patients
      const { count: patientCount } = await supabase
        .from('pacientes')
        .select('*', { count: 'exact', head: true })
        .eq('nutricionista_id', user?.id);

      // 2. Appointments this week
      const now = new Date();
      const firstDay = new Date(now.setDate(now.getDate() - now.getDay())); // Sunday
      const lastDay = new Date(now.setDate(now.getDate() - now.getDay() + 6)); // Saturday
      
      const { count: weekAppointments } = await supabase
        .from('consultas')
        .select('*, pacientes!inner(nutricionista_id)', { count: 'exact', head: true })
        .eq('pacientes.nutricionista_id', user?.id)
        .gte('data_consulta', firstDay.toISOString().split('T')[0])
        .lte('data_consulta', lastDay.toISOString().split('T')[0]);

      // 3. Patients without followup
      // Logic: last appointment > 30 days ago AND no future appointment
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const todayStr = new Date().toISOString().split('T')[0];

      // Fetch all patients with their appointments
      const { data: patientsData } = await supabase
        .from('pacientes')
        .select(`
          id, 
          nome,
          consultas (
            data_consulta,
            proximo_retorno
          )
        `)
        .eq('nutricionista_id', user?.id);

      const noFollowup = (patientsData || []).filter(p => {
        if (!p.consultas || p.consultas.length === 0) return false;

        // Sort appointments by date desc
        const sortedConsultas = [...p.consultas].sort((a, b) => 
          new Date(b.data_consulta).getTime() - new Date(a.data_consulta).getTime()
        );

        const lastConsulta = sortedConsultas[0];
        const lastDate = new Date(lastConsulta.data_consulta);
        
        // Check if last was > 30 days ago
        const wasLongAgo = lastDate < thirtyDaysAgo;

        // Check if there's any future return scheduled
        const hasFutureReturn = p.consultas.some(c => 
          c.proximo_retorno && c.proximo_retorno >= todayStr
        );

        return wasLongAgo && !hasFutureReturn;
      }).map(p => ({ id: p.id, nome: p.nome }));

      setData({
        totalPatients: patientCount || 0,
        appointmentsThisWeek: weekAppointments || 0,
        patientsWithoutFollowup: noFollowup
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="layout-container">
      <Sidebar />
      
      <main className="main-content">
        <h1 className="page-title">Dashboard</h1>

        {loading ? (
          <div>Carregando dados...</div>
        ) : (
          <>
            <div className="dashboard-grid">
              <div className="card">
                <div className="card-header">
                  <span className="card-title">Total de Pacientes</span>
                </div>
                <div className="card-value">{data.totalPatients}</div>
              </div>

              <div className="card">
                <div className="card-header">
                  <span className="card-title">Consultas da Semana</span>
                </div>
                <div className="card-value">{data.appointmentsThisWeek}</div>
              </div>

              <div className="card patients-list-card">
                <div className="card-header">
                  <span className="card-title">Pacientes sem retorno</span>
                </div>
                
                <div className="list-container">
                  {data.patientsWithoutFollowup.length > 0 ? (
                    data.patientsWithoutFollowup.map(patient => (
                      <div key={patient.id} className="list-item">
                        <Link to={`/pacientes/${patient.id}`} className="patient-link">
                          {patient.nome}
                        </Link>
                        <span style={{ fontSize: '0.8rem', color: '#888' }}>Sem retorno agendado</span>
                      </div>
                    ))
                  ) : (
                    <p className="empty-message">Nenhum paciente sem retorno no momento</p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
