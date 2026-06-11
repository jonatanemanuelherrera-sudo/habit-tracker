'use client';

import React, { useState, useEffect } from 'react';

export default function HabitTrackerApp() {
  const [activeTab, setActiveTab] = useState('calendar');
  const [habits, setHabits] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [newHabit, setNewHabit] = useState({ name: '', frequency: [1, 2, 3, 4, 5] });
  const [newTask, setNewTask] = useState({ 
    nombre: '', 
    categoria: 'casa', 
    prioridad: 'media', 
    plazo_dias: 7,
    notas: ''
  });
  const [showAddHabit, setShowAddHabit] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);
  const [completedHabits, setCompletedHabits] = useState({});

  // Paleta de colores
  const PRIMARY_ORANGE = '#D85A30';
  const SECONDARY_CORAL = '#BA7517';
  const GRAY_NEUTRAL = '#5F5E5A';
  const BLUE_ACCENT = '#185FA5';
  const GREEN_COMPLETE = '#3B6D11';
  const colors = ['#D85A30', '#BA7517', '#185FA5', '#7F77DD', '#3B6D11', '#888780', '#E24B4A'];

  // Categorías de tareas
  const categories = {
    casa: { label: 'Casa', emoji: '🏠', color: '#FF6B6B' },
    trabajo: { label: 'Trabajo', emoji: '💼', color: '#4ECDC4' },
    salud: { label: 'Salud', emoji: '❤️', color: '#FFE66D' },
    educacion: { label: 'Educación', emoji: '📚', color: '#95E1D3' },
    personal: { label: 'Personal', emoji: '✨', color: '#C7B3E5' }
  };

  // Prioridades
  const priorities = {
    alta: { label: 'Alta', color: '#E74C3C', icon: '🔴' },
    media: { label: 'Media', color: '#F39C12', icon: '🟡' },
    baja: { label: 'Baja', color: '#27AE60', icon: '🟢' }
  };

  // Cargar datos del localStorage
  useEffect(() => {
    const saved = localStorage.getItem('habitTrackerData');
    if (saved) {
      const data = JSON.parse(saved);
      setHabits(data.habits || []);
      setCompletedHabits(data.completed || {});
      setTasks(data.tasks || []);
    }
  }, []);

  // Guardar datos en localStorage
  useEffect(() => {
    localStorage.setItem('habitTrackerData', JSON.stringify({ 
      habits, 
      completed: completedHabits,
      tasks 
    }));
  }, [habits, completedHabits, tasks]);

  // Funciones para Hábitos
  const getDayOfWeek = (date) => {
    const d = date.getDay();
    return d === 0 ? 7 : d;
  };

  const getTodaysHabits = () => {
    const dow = getDayOfWeek(selectedDate);
    return habits.filter(h => h.frequency.includes(dow));
  };

  const addHabit = () => {
    if (newHabit.name.trim()) {
      const habit = {
        id: Date.now(),
        name: newHabit.name,
        frequency: newHabit.frequency,
        createdDate: new Date().toISOString(),
      };
      setHabits([...habits, habit]);
      setNewHabit({ name: '', frequency: [1, 2, 3, 4, 5] });
      setShowAddHabit(false);
    }
  };

  const toggleHabit = (habitId) => {
    const dateStr = selectedDate.toISOString().split('T')[0];
    const key = `${habitId}-${dateStr}`;
    const newCompleted = { ...completedHabits };
    if (newCompleted[key]) {
      delete newCompleted[key];
    } else {
      newCompleted[key] = true;
    }
    setCompletedHabits(newCompleted);
  };

  const deleteHabit = (habitId) => {
    setHabits(habits.filter(h => h.id !== habitId));
  };

  // Funciones para Tareas
  const calcularDiasTranscurridos = (fechaCreacion) => {
    const hoy = new Date();
    const creacion = new Date(fechaCreacion);
    const diff = hoy - creacion;
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  };

  const calcularFechaVencimiento = (fechaCreacion, plazo_dias) => {
    const fecha = new Date(fechaCreacion);
    fecha.setDate(fecha.getDate() + plazo_dias);
    return fecha;
  };

  const getDiasRestantes = (fechaCreacion, plazo_dias) => {
    const vencimiento = calcularFechaVencimiento(fechaCreacion, plazo_dias);
    const hoy = new Date();
    const diff = vencimiento - hoy;
    const dias = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return Math.max(0, dias);
  };

  const getColorPorDiasRestantes = (diasRestantes) => {
    if (diasRestantes <= 2) return '#E74C3C'; // Rojo
    if (diasRestantes <= 5) return '#F39C12'; // Naranja
    return '#27AE60'; // Verde
  };

  const addTask = () => {
    if (newTask.nombre.trim() && newTask.plazo_dias > 0) {
      const task = {
        id: Date.now(),
        nombre: newTask.nombre,
        categoria: newTask.categoria,
        prioridad: newTask.prioridad,
        plazo_dias: parseInt(newTask.plazo_dias),
        notas: newTask.notas,
        fecha_creacion: new Date().toISOString().split('T')[0],
        completada: false,
        fecha_completada: null
      };
      setTasks([...tasks, task]);
      setNewTask({ 
        nombre: '', 
        categoria: 'casa', 
        prioridad: 'media', 
        plazo_dias: 7,
        notas: ''
      });
      setShowAddTask(false);
    }
  };

  const toggleTaskComplete = (taskId) => {
    setTasks(tasks.map(task => 
      task.id === taskId 
        ? { ...task, completada: !task.completada, fecha_completada: !task.completada ? new Date().toISOString() : null }
        : task
    ));
  };

  const deleteTask = (taskId) => {
    setTasks(tasks.filter(t => t.id !== taskId));
  };

  const getTasksSorted = () => {
    return [...tasks]
      .filter(t => !t.completada)
      .sort((a, b) => getDiasRestantes(b.fecha_creacion, b.plazo_dias) - getDiasRestantes(a.fecha_creacion, a.plazo_dias))
      .sort((a, b) => {
        const priorityOrder = { alta: 0, media: 1, baja: 2 };
        return priorityOrder[a.prioridad] - priorityOrder[b.prioridad];
      });
  };

  const getTasksCompletadas = () => {
    return tasks.filter(t => t.completada);
  };

  // Reportes
  const getReportData = () => {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    
    let weekStats = {};
    let monthStats = {};
    
    habits.forEach(habit => {
      weekStats[habit.id] = 0;
      monthStats[habit.id] = 0;
      
      for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart);
        date.setDate(date.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];
        if (completedHabits[`${habit.id}-${dateStr}`]) {
          weekStats[habit.id]++;
        }
      }
      
      for (let d = 1; d <= 31; d++) {
        const date = new Date(today.getFullYear(), today.getMonth(), d);
        if (date.getMonth() !== today.getMonth()) break;
        const dateStr = date.toISOString().split('T')[0];
        if (completedHabits[`${habit.id}-${dateStr}`]) {
          monthStats[habit.id]++;
        }
      }
    });
    
    return { weekStats, monthStats };
  };

  // Renderizar calendario
  const renderCalendar = () => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    
    return (
      <div style={{ background: 'white', borderRadius: '12px', border: `0.5px solid ${GRAY_NEUTRAL}30`, padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '500', color: GRAY_NEUTRAL }}>{monthNames[month]} {year}</h3>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => setSelectedDate(new Date(year, month - 1, 1))} style={{ padding: '6px 12px', border: `0.5px solid ${PRIMARY_ORANGE}`, borderRadius: '8px', background: 'transparent', color: PRIMARY_ORANGE, cursor: 'pointer', fontWeight: '500', fontSize: '12px', transition: 'all 0.2s' }} onMouseEnter={(e) => e.target.style.background = PRIMARY_ORANGE + '15'} onMouseLeave={(e) => e.target.style.background = 'transparent'}>←</button>
            <button onClick={() => setSelectedDate(new Date())} style={{ padding: '6px 12px', border: `0.5px solid ${PRIMARY_ORANGE}`, borderRadius: '8px', background: 'transparent', color: PRIMARY_ORANGE, cursor: 'pointer', fontWeight: '500', fontSize: '12px', transition: 'all 0.2s' }} onMouseEnter={(e) => e.target.style.background = PRIMARY_ORANGE + '15'} onMouseLeave={(e) => e.target.style.background = 'transparent'}>Hoy</button>
            <button onClick={() => setSelectedDate(new Date(year, month + 1, 1))} style={{ padding: '6px 12px', border: `0.5px solid ${PRIMARY_ORANGE}`, borderRadius: '8px', background: 'transparent', color: PRIMARY_ORANGE, cursor: 'pointer', fontWeight: '500', fontSize: '12px', transition: 'all 0.2s' }} onMouseEnter={(e) => e.target.style.background = PRIMARY_ORANGE + '15'} onMouseLeave={(e) => e.target.style.background = 'transparent'}>→</button>
          </div>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
          {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sab'].map(d => (
            <div key={d} style={{ textAlign: 'center', fontSize: '12px', fontWeight: '500', color: GRAY_NEUTRAL, padding: '8px 0' }}>{d}</div>
          ))}
          
          {days.map((day, idx) => {
            const isSelected = day && selectedDate.getDate() === day && selectedDate.getMonth() === month && selectedDate.getFullYear() === year;
            const isToday = day && new Date().getDate() === day && new Date().getMonth() === month && new Date().getFullYear() === year;
            
            return (
              <button
                key={idx}
                onClick={() => day && setSelectedDate(new Date(year, month, day))}
                style={{
                  padding: '12px',
                  border: isSelected ? `2px solid ${PRIMARY_ORANGE}` : '0.5px solid rgba(95, 94, 90, 0.2)',
                  borderRadius: '8px',
                  background: isSelected ? PRIMARY_ORANGE : isToday ? PRIMARY_ORANGE + '20' : 'transparent',
                  color: isSelected ? 'white' : isToday ? PRIMARY_ORANGE : GRAY_NEUTRAL,
                  cursor: day ? 'pointer' : 'default',
                  fontWeight: day ? '500' : 'normal',
                  fontSize: '14px',
                  transition: 'all 0.2s',
                }}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const { weekStats, monthStats } = getReportData();
  const todaysHabits = getTodaysHabits();
  const tasksSorted = getTasksSorted();
  const tasksCompletadas = getTasksCompletadas();

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem', paddingBottom: '1rem', borderBottom: `2px solid ${PRIMARY_ORANGE}` }}>
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '600', color: GRAY_NEUTRAL }}>Tracker de Hábitos y Tareas</h1>
        <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: GRAY_NEUTRAL, opacity: 0.7 }}>Gestiona tus hábitos diarios, tareas y alcanza tus objetivos</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '1rem' }}>
        {[
          { id: 'calendar', label: 'Calendario', icon: '📅' },
          { id: 'habits', label: 'Hábitos', icon: '✓' },
          { id: 'tasks', label: 'Tareas', icon: '📋' },
          { id: 'reports', label: 'Reportes', icon: '📊' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '10px 18px',
              border: activeTab === tab.id ? `2px solid ${PRIMARY_ORANGE}` : `0.5px solid rgba(95, 94, 90, 0.3)`,
              background: activeTab === tab.id ? PRIMARY_ORANGE : 'white',
              color: activeTab === tab.id ? 'white' : GRAY_NEUTRAL,
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: activeTab === tab.id ? '600' : '500',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '15px',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap'
            }}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* CALENDAR TAB */}
      {activeTab === 'calendar' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {renderCalendar()}
          <div style={{ background: PRIMARY_ORANGE + '10', borderRadius: '12px', padding: '1.5rem', borderLeft: `4px solid ${PRIMARY_ORANGE}`, border: `1px solid ${PRIMARY_ORANGE}30` }}>
            <p style={{ margin: '0 0 1rem 0', fontSize: '13px', color: GRAY_NEUTRAL, opacity: 0.7 }}>Fecha seleccionada</p>
            <p style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: GRAY_NEUTRAL }}>{selectedDate.toLocaleDateString('es-AR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
        </div>
      )}

      {/* HABITS TAB */}
      {activeTab === 'habits' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: GRAY_NEUTRAL }}>
              {selectedDate.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric' })}
            </h3>
            <button
              onClick={() => setShowAddHabit(!showAddHabit)}
              style={{
                padding: '10px 18px',
                background: PRIMARY_ORANGE,
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '15px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.background = SECONDARY_CORAL}
              onMouseLeave={(e) => e.target.style.background = PRIMARY_ORANGE}
            >
              ➕ Agregar hábito
            </button>
          </div>

          {showAddHabit && (
            <div style={{ background: 'white', borderRadius: '12px', padding: '1.5rem', border: `1px solid ${PRIMARY_ORANGE}30` }}>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '600', color: GRAY_NEUTRAL }}>Nombre del hábito</label>
                <input
                  type="text"
                  value={newHabit.name}
                  onChange={(e) => setNewHabit({ ...newHabit, name: e.target.value })}
                  placeholder="Ej: Ejercicio, Meditación, Lectura..."
                  style={{ width: '100%', padding: '10px 12px', border: `0.5px solid rgba(95, 94, 90, 0.3)`, borderRadius: '8px', boxSizing: 'border-box', fontSize: '14px', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: GRAY_NEUTRAL }}>¿Qué días de la semana?</label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {[
                    { id: 1, label: 'Lun' },
                    { id: 2, label: 'Mar' },
                    { id: 3, label: 'Mié' },
                    { id: 4, label: 'Jue' },
                    { id: 5, label: 'Vie' },
                    { id: 6, label: 'Sab' },
                    { id: 7, label: 'Dom' }
                  ].map(day => (
                    <button
                      key={day.id}
                      onClick={() => {
                        const freq = newHabit.frequency;
                        if (freq.includes(day.id)) {
                          setNewHabit({ ...newHabit, frequency: freq.filter(d => d !== day.id) });
                        } else {
                          setNewHabit({ ...newHabit, frequency: [...freq, day.id].sort() });
                        }
                      }}
                      style={{
                        padding: '8px 12px',
                        border: `0.5px solid ${newHabit.frequency.includes(day.id) ? PRIMARY_ORANGE : GRAY_NEUTRAL}30`,
                        background: newHabit.frequency.includes(day.id) ? PRIMARY_ORANGE : 'transparent',
                        color: newHabit.frequency.includes(day.id) ? 'white' : GRAY_NEUTRAL,
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '500',
                        fontSize: '14px',
                        transition: 'all 0.2s'
                      }}
                    >
                      {day.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={addHabit}
                  style={{
                    flex: 1,
                    padding: '10px',
                    background: PRIMARY_ORANGE,
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '600',
                    fontSize: '15px',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => e.target.style.background = SECONDARY_CORAL}
                  onMouseLeave={(e) => e.target.style.background = PRIMARY_ORANGE}
                >
                  Crear hábito
                </button>
                <button
                  onClick={() => setShowAddHabit(false)}
                  style={{
                    flex: 1,
                    padding: '10px',
                    background: 'white',
                    border: `0.5px solid rgba(95, 94, 90, 0.3)`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '500',
                    fontSize: '15px',
                    color: GRAY_NEUTRAL
                  }}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {todaysHabits.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: GRAY_NEUTRAL, opacity: 0.6, background: 'white', borderRadius: '12px' }}>
              <p style={{ fontSize: '16px' }}>📭 No hay hábitos asignados para hoy</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {todaysHabits.map((habit, idx) => {
                const dateStr = selectedDate.toISOString().split('T')[0];
                const isCompleted = completedHabits[`${habit.id}-${dateStr}`];
                const habitColor = colors[idx % colors.length];
                
                return (
                  <div
                    key={habit.id}
                    style={{
                      background: 'white',
                      border: `0.5px solid rgba(95, 94, 90, 0.2)`,
                      borderRadius: '12px',
                      padding: '1rem 1.25rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      opacity: isCompleted ? 0.6 : 1,
                      borderLeft: `4px solid ${habitColor}`
                    }}
                    onClick={() => toggleHabit(habit.id)}
                  >
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '8px',
                      background: habitColor + '20',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: habitColor,
                      fontSize: '20px',
                      flexShrink: 0
                    }}>
                      {['❤️', '📚', '💪', '🌙', '🍎', '🏃', '🧘'][idx % 7]}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontWeight: '600', color: GRAY_NEUTRAL, textDecoration: isCompleted ? 'line-through' : 'none' }}>{habit.name}</p>
                    </div>
                    <div style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      border: `2px solid ${isCompleted ? GREEN_COMPLETE : GRAY_NEUTRAL}40`,
                      background: isCompleted ? GREEN_COMPLETE : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontWeight: 'bold',
                      transition: 'all 0.2s',
                      fontSize: '12px'
                    }}>
                      {isCompleted && '✓'}
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteHabit(habit.id); }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: GRAY_NEUTRAL,
                        opacity: 0.4,
                        cursor: 'pointer',
                        fontSize: '16px',
                        padding: '4px'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
                      onMouseLeave={(e) => e.currentTarget.style.opacity = '0.4'}
                    >
                      🗑️
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TASKS TAB */}
      {activeTab === 'tasks' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: GRAY_NEUTRAL }}>
              Mis Tareas y Agenda
            </h3>
            <button
              onClick={() => setShowAddTask(!showAddTask)}
              style={{
                padding: '10px 18px',
                background: PRIMARY_ORANGE,
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '15px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.target.style.background = SECONDARY_CORAL}
              onMouseLeave={(e) => e.target.style.background = PRIMARY_ORANGE}
            >
              ➕ Agregar tarea
            </button>
          </div>

          {showAddTask && (
            <div style={{ background: 'white', borderRadius: '12px', padding: '1.5rem', border: `1px solid ${PRIMARY_ORANGE}30` }}>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '600', color: GRAY_NEUTRAL }}>Nombre de la tarea</label>
                <input
                  type="text"
                  value={newTask.nombre}
                  onChange={(e) => setNewTask({ ...newTask, nombre: e.target.value })}
                  placeholder="Ej: Pintar mi pieza, Limpiar garaje..."
                  style={{ width: '100%', padding: '10px 12px', border: `0.5px solid rgba(95, 94, 90, 0.3)`, borderRadius: '8px', boxSizing: 'border-box', fontSize: '14px', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '600', color: GRAY_NEUTRAL }}>Categoría</label>
                  <select
                    value={newTask.categoria}
                    onChange={(e) => setNewTask({ ...newTask, categoria: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', border: `0.5px solid rgba(95, 94, 90, 0.3)`, borderRadius: '8px', fontSize: '14px', fontFamily: 'inherit' }}
                  >
                    {Object.entries(categories).map(([key, cat]) => (
                      <option key={key} value={key}>{cat.emoji} {cat.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '600', color: GRAY_NEUTRAL }}>Prioridad</label>
                  <select
                    value={newTask.prioridad}
                    onChange={(e) => setNewTask({ ...newTask, prioridad: e.target.value })}
                    style={{ width: '100%', padding: '10px 12px', border: `0.5px solid rgba(95, 94, 90, 0.3)`, borderRadius: '8px', fontSize: '14px', fontFamily: 'inherit' }}
                  >
                    <option value="alta">🔴 Alta</option>
                    <option value="media">🟡 Media</option>
                    <option value="baja">🟢 Baja</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '600', color: GRAY_NEUTRAL }}>Plazo (en días)</label>
                <input
                  type="number"
                  value={newTask.plazo_dias}
                  onChange={(e) => setNewTask({ ...newTask, plazo_dias: e.target.value })}
                  min="1"
                  max="365"
                  style={{ width: '100%', padding: '10px 12px', border: `0.5px solid rgba(95, 94, 90, 0.3)`, borderRadius: '8px', boxSizing: 'border-box', fontSize: '14px', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '600', color: GRAY_NEUTRAL }}>Notas (opcional)</label>
                <textarea
                  value={newTask.notas}
                  onChange={(e) => setNewTask({ ...newTask, notas: e.target.value })}
                  placeholder="Detalles adicionales de la tarea..."
                  style={{ width: '100%', minHeight: '80px', padding: '10px 12px', border: `0.5px solid rgba(95, 94, 90, 0.3)`, borderRadius: '8px', boxSizing: 'border-box', fontSize: '14px', fontFamily: 'inherit', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={addTask}
                  style={{
                    flex: 1,
                    padding: '10px',
                    background: PRIMARY_ORANGE,
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '600',
                    fontSize: '15px',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => e.target.style.background = SECONDARY_CORAL}
                  onMouseLeave={(e) => e.target.style.background = PRIMARY_ORANGE}
                >
                  Crear tarea
                </button>
                <button
                  onClick={() => setShowAddTask(false)}
                  style={{
                    flex: 1,
                    padding: '10px',
                    background: 'white',
                    border: `0.5px solid rgba(95, 94, 90, 0.3)`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '500',
                    fontSize: '15px',
                    color: GRAY_NEUTRAL
                  }}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {/* Tareas Pendientes */}
          <div style={{ background: 'white', borderRadius: '12px', padding: '1.5rem', border: `0.5px solid rgba(95, 94, 90, 0.2)` }}>
            <h4 style={{ margin: '0 0 1rem 0', fontSize: '16px', fontWeight: '600', color: GRAY_NEUTRAL }}>
              📌 Tareas Pendientes ({tasksSorted.length})
            </h4>
            
            {tasksSorted.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: GRAY_NEUTRAL, opacity: 0.6 }}>
                <p>✨ No hay tareas pendientes - ¡Excelente!</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {tasksSorted.map((task) => {
                  const diasRestantes = getDiasRestantes(task.fecha_creacion, task.plazo_dias);
                  const diasTranscurridos = calcularDiasTranscurridos(task.fecha_creacion);
                  const porcentaje = Math.min((diasTranscurridos / task.plazo_dias) * 100, 100);
                  const colorAlerta = getColorPorDiasRestantes(diasRestantes);
                  const cat = categories[task.categoria];
                  
                  return (
                    <div
                      key={task.id}
                      style={{
                        background: 'white',
                        border: `1px solid rgba(95, 94, 90, 0.2)`,
                        borderRadius: '12px',
                        padding: '1rem',
                        borderLeft: `4px solid ${colorAlerta}`
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.75rem' }}>
                        <div>
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                            <span style={{ fontSize: '14px', fontWeight: '600', color: '#fff', background: priorities[task.prioridad].color, padding: '2px 8px', borderRadius: '4px' }}>
                              {priorities[task.prioridad].icon} {priorities[task.prioridad].label}
                            </span>
                            <span style={{ fontSize: '12px', color: '#fff', background: cat.color, padding: '2px 8px', borderRadius: '4px' }}>
                              {cat.emoji} {cat.label}
                            </span>
                          </div>
                          <h5 style={{ margin: '4px 0', fontSize: '15px', fontWeight: '600', color: GRAY_NEUTRAL }}>{task.nombre}</h5>
                        </div>
                        <button
                          onClick={() => deleteTask(task.id)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: GRAY_NEUTRAL,
                            opacity: 0.4,
                            cursor: 'pointer',
                            fontSize: '18px',
                            padding: '0'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                          onMouseLeave={(e) => e.currentTarget.style.opacity = '0.4'}
                        >
                          🗑️
                        </button>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', fontSize: '13px', color: GRAY_NEUTRAL, opacity: 0.7 }}>
                        <span>Vencimiento: {calcularFechaVencimiento(task.fecha_creacion, task.plazo_dias).toLocaleDateString('es-AR')}</span>
                        <span style={{ color: colorAlerta, fontWeight: '600' }}>
                          {diasRestantes === 0 ? '¡Vence hoy!' : `Faltan ${diasRestantes} ${diasRestantes === 1 ? 'día' : 'días'}`}
                        </span>
                      </div>

                      {task.notas && (
                        <div style={{ marginBottom: '0.75rem', padding: '8px', background: GRAY_NEUTRAL + '08', borderRadius: '6px', fontSize: '13px', color: GRAY_NEUTRAL, fontStyle: 'italic' }}>
                          📝 {task.notas}
                        </div>
                      )}

                      <div style={{ marginBottom: '0.75rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                          <span style={{ color: GRAY_NEUTRAL, opacity: 0.7 }}>Progreso</span>
                          <span style={{ color: GRAY_NEUTRAL, fontWeight: '600' }}>{diasTranscurridos}/{task.plazo_dias} días</span>
                        </div>
                        <div style={{ width: '100%', height: '6px', background: GRAY_NEUTRAL + '15', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{ height: '100%', background: colorAlerta, width: `${porcentaje}%`, transition: 'width 0.3s' }} />
                        </div>
                      </div>

                      <button
                        onClick={() => toggleTaskComplete(task.id)}
                        style={{
                          width: '100%',
                          padding: '10px',
                          background: GREEN_COMPLETE,
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: '600',
                          fontSize: '14px',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => e.target.style.opacity = '0.9'}
                        onMouseLeave={(e) => e.target.style.opacity = '1'}
                      >
                        ✓ Marcar como completada
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Tareas Completadas */}
          {tasksCompletadas.length > 0 && (
            <div style={{ background: 'white', borderRadius: '12px', padding: '1.5rem', border: `0.5px solid rgba(95, 94, 90, 0.2)` }}>
              <h4 style={{ margin: '0 0 1rem 0', fontSize: '16px', fontWeight: '600', color: GRAY_NEUTRAL }}>
                ✅ Tareas Completadas ({tasksCompletadas.length})
              </h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {tasksCompletadas.map((task) => {
                  return (
                    <div
                      key={task.id}
                      style={{
                        background: GREEN_COMPLETE + '10',
                        border: `1px solid ${GREEN_COMPLETE}30`,
                        borderRadius: '8px',
                        padding: '0.75rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div>
                        <p style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: '600', color: GRAY_NEUTRAL, textDecoration: 'line-through', opacity: 0.6 }}>{task.nombre}</p>
                        <p style={{ margin: 0, fontSize: '12px', color: GRAY_NEUTRAL, opacity: 0.5 }}>Completada el {new Date(task.fecha_completada).toLocaleDateString('es-AR')}</p>
                      </div>
                      <button
                        onClick={() => deleteTask(task.id)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: GRAY_NEUTRAL,
                          opacity: 0.4,
                          cursor: 'pointer',
                          fontSize: '16px',
                          padding: '4px'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
                        onMouseLeave={(e) => e.currentTarget.style.opacity = '0.4'}
                      >
                        🗑️
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* REPORTS TAB */}
      {activeTab === 'reports' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div style={{ background: 'white', border: `0.5px solid rgba(95, 94, 90, 0.2)`, borderRadius: '12px', padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem 0', fontSize: '18px', fontWeight: '600', color: GRAY_NEUTRAL }}>Reporte Semanal de Hábitos</h3>
            {habits.length === 0 ? (
              <p style={{ color: GRAY_NEUTRAL, opacity: 0.6 }}>Crea algunos hábitos para ver reportes</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {habits.map((habit, idx) => (
                  <div key={habit.id} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: '14px', fontWeight: '500', color: GRAY_NEUTRAL }}>{habit.name}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {[...Array(7)].map((_, i) => {
                        const completed = (weekStats[habit.id] || 0) >= i + 1;
                        const habitColor = colors[idx % colors.length];
                        return (
                          <div
                            key={i}
                            style={{
                              width: '20px',
                              height: '20px',
                              borderRadius: '4px',
                              background: completed ? habitColor : GRAY_NEUTRAL + '15',
                              border: `0.5px solid rgba(95, 94, 90, 0.2)`
                            }}
                          />
                        );
                      })}
                    </div>
                    <span style={{ fontSize: '14px', fontWeight: '600', minWidth: '35px', textAlign: 'right', color: GRAY_NEUTRAL }}>
                      {weekStats[habit.id] || 0}/7
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ background: 'white', border: `0.5px solid rgba(95, 94, 90, 0.2)`, borderRadius: '12px', padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem 0', fontSize: '18px', fontWeight: '600', color: GRAY_NEUTRAL }}>Reporte Mensual de Hábitos</h3>
            {habits.length === 0 ? (
              <p style={{ color: GRAY_NEUTRAL, opacity: 0.6 }}>Crea algunos hábitos para ver reportes</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {habits.map((habit, idx) => {
                  const habitColor = colors[idx % colors.length];
                  return (
                    <div key={habit.id} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: 0, fontSize: '14px', fontWeight: '500', color: GRAY_NEUTRAL }}>{habit.name}</p>
                      </div>
                      <div style={{
                        flex: '0 0 200px',
                        height: '8px',
                        background: GRAY_NEUTRAL + '15',
                        borderRadius: '4px',
                        overflow: 'hidden',
                        border: `0.5px solid rgba(95, 94, 90, 0.2)`
                      }}>
                        <div style={{
                          height: '100%',
                          background: habitColor,
                          width: `${Math.min(((monthStats[habit.id] || 0) / 31) * 100, 100)}%`,
                          transition: 'width 0.3s'
                        }} />
                      </div>
                      <span style={{ fontSize: '14px', fontWeight: '600', minWidth: '40px', textAlign: 'right', color: GRAY_NEUTRAL }}>
                        {monthStats[habit.id] || 0}/31
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div style={{ background: 'white', border: `0.5px solid rgba(95, 94, 90, 0.2)`, borderRadius: '12px', padding: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1rem 0', fontSize: '18px', fontWeight: '600', color: GRAY_NEUTRAL }}>Resumen de Tareas</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ background: PRIMARY_ORANGE + '10', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
                <p style={{ margin: 0, fontSize: '12px', color: GRAY_NEUTRAL, opacity: 0.7 }}>Tareas Pendientes</p>
                <p style={{ margin: '4px 0 0 0', fontSize: '24px', fontWeight: '600', color: PRIMARY_ORANGE }}>{tasksSorted.length}</p>
              </div>
              <div style={{ background: GREEN_COMPLETE + '10', padding: '1rem', borderRadius: '8px', textAlign: 'center' }}>
                <p style={{ margin: 0, fontSize: '12px', color: GRAY_NEUTRAL, opacity: 0.7 }}>Tareas Completadas</p>
                <p style={{ margin: '4px 0 0 0', fontSize: '24px', fontWeight: '600', color: GREEN_COMPLETE }}>{tasksCompletadas.length}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
