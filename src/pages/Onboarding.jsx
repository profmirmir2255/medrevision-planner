import { useState, useEffect } from 'react';

const defaultData = {
  goalType: '',
  examName: '',
  examDate: '',
  medicalSchool: '',
  studyMethods: {
    anki: false,
    questionBanks: false,
    mindMaps: false,
    notes: false,
    video: false,
    peerTeaching: false,
    other: '',
    ankiConfig: {
      dailyReviewTarget: 50,
      newCardsPerDay: 20,
      deckNames: ''
    }
  }
};

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState(() => {
    // load from localStorage if exists
    const stored = localStorage.getItem('onboardingData');
    return stored ? JSON.parse(stored) : defaultData;
  });
  const [error, setError] = useState('');

  useEffect(() => {
    // persist incrementally
    localStorage.setItem('onboardingData', JSON.stringify(data));
  }, [data]);

  const next = () => {
    // simple per-step validation
    if (step === 1) {
      if (!data.goalType) {
        setError('Select a primary goal.');
        return;
      }
      if (data.goalType === 'exam' && (!data.examName || !data.examDate)) {
        setError('Provide exam name and date.');
        return;
      }
      if (!data.medicalSchool) {
        setError('Enter your medical school or self-study.');
        return;
      }
    }
    if (step === 2) {
      const methods = data.studyMethods;
      const anySelected =
        methods.anki ||
        methods.questionBanks ||
        methods.mindMaps ||
        methods.notes ||
        methods.video ||
        methods.peerTeaching ||
        methods.other.trim() !== '';
      if (!anySelected) {
        setError('Choose at least one study method.');
        return;
      }
      if (methods.anki) {
        const cfg = methods.ankiConfig;
        if (cfg.dailyReviewTarget <= 0 || cfg.newCardsPerDay <= 0) {
          setError('Anki targets must be positive.');
          return;
        }
      }
    }
    setError('');
    setStep(s => Math.min(6, s + 1));
  };

  const prev = () => {
    setError('');
    setStep(s => Math.max(1, s - 1));
  };

  const toggleMethod = (name) => {
    setData(d => ({
      ...d,
      studyMethods: {
        ...d.studyMethods,
        [name]: !d.studyMethods[name]
      }
    }));
  };

  const updateAnkiConfig = (field, value) => {
    setData(d => ({
      ...d,
      studyMethods: {
        ...d.studyMethods,
        ankiConfig: {
          ...d.studyMethods.ankiConfig,
          [field]: value
        }
      }
    }));
  };

  return (
    <div style={{ padding: 24, maxWidth: 700, margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Onboarding — Step {step}</h1>
      {error && (
        <div style={{ background: '#ffe3e3', padding: 12, borderRadius: 8, marginBottom: 12, color: '#900' }}>
          {error}
        </div>
      )}

      {step === 1 && (
        <div>
          <div style={{ marginBottom: 16 }}>
            <label>
              Primary goal:
              <select
                value={data.goalType}
                onChange={e => setData(d => ({ ...d, goalType: e.target.value }))}
                style={{ marginLeft: 8 }}
              >
                <option value="">Select</option>
                <option value="exam">Pass a specific upcoming exam</option>
                <option value="understanding">Deep clinical understanding</option>
                <option value="consistency">Consistent habit / progress</option>
                <option value="other">Other</option>
              </select>
            </label>
          </div>

          {data.goalType === 'exam' && (
            <div style={{ marginBottom: 16 }}>
              <div>
                <label>
                  Exam name:
                  <input
                    type="text"
                    value={data.examName}
                    onChange={e => setData(d => ({ ...d, examName: e.target.value }))}
                    placeholder="e.g. USMLE Step 1"
                    style={{ marginLeft: 8 }}
                  />
                </label>
              </div>
              <div style={{ marginTop: 8 }}>
                <label>
                  Exam date:
                  <input
                    type="date"
                    value={data.examDate}
                    onChange={e => setData(d => ({ ...d, examDate: e.target.value }))}
                    style={{ marginLeft: 8 }}
                  />
                </label>
              </div>
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <label>
              Medical school or program:
              <input
                type="text"
                value={data.medicalSchool}
                onChange={e => setData(d => ({ ...d, medicalSchool: e.target.value }))}
                placeholder="e.g. University of Oxford or Self-studying"
                style={{ marginLeft: 8, width: '60%' }}
              />
            </label>
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <h2>Preferred Study Methods</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
            {[
              { key: 'anki', label: 'Flashcards (Anki)' },
              { key: 'questionBanks', label: 'Question Banks' },
              { key: 'mindMaps', label: 'Mind Maps' },
              { key: 'notes', label: 'Written Notes' },
              { key: 'video', label: 'Video Review' },
              { key: 'peerTeaching', label: 'Peer Teaching' }
            ].map(m => (
              <div
                key={m.key}
                onClick={() => toggleMethod(m.key)}
                style={{
                  padding: 12,
                  border: '2px solid',
                  borderColor: data.studyMethods[m.key] ? '#4f9aff' : '#ccc',
                  borderRadius: 8,
                  cursor: 'pointer',
                  minWidth: 140,
                  userSelect: 'none'
                }}
              >
                <input
                  type="checkbox"
                  checked={!!data.studyMethods[m.key]}
                  readOnly
                  style={{ marginRight: 6 }}
                />
                {m.label}
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>
              Other / custom:
              <input
                type="text"
                value={data.studyMethods.other}
                onChange={e =>
                  setData(d => ({
                    ...d,
                    studyMethods: { ...d.studyMethods, other: e.target.value }
                  }))
                }
                placeholder="e.g. group discussion"
                style={{ marginLeft: 8, width: '50%' }}
              />
            </label>
          </div>

          {data.studyMethods.anki && (
            <div style={{ padding: 12, border: '1px solid #ccc', borderRadius: 8, marginTop: 8 }}>
              <h3>Anki configuration</h3>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <label>
                  Daily review target:
                  <input
                    type="number"
                    min={1}
                    value={data.studyMethods.ankiConfig.dailyReviewTarget}
                    onChange={e => updateAnkiConfig('dailyReviewTarget', Number(e.target.value))}
                    style={{ marginLeft: 8, width: 80 }}
                  />
                </label>
                <label>
                  New cards per day:
                  <input
                    type="number"
                    min={1}
                    value={data.studyMethods.ankiConfig.newCardsPerDay}
                    onChange={e => updateAnkiConfig('newCardsPerDay', Number(e.target.value))}
                    style={{ marginLeft: 8, width: 80 }}
                  />
                </label>
              </div>
              <div style={{ marginTop: 8 }}>
                <label>
                  Deck names (one per line):
                  <textarea
                    value={data.studyMethods.ankiConfig.deckNames}
                    onChange={e => updateAnkiConfig('deckNames', e.target.value)}
                    placeholder="Cardiology\nPharmacology"
                    rows={3}
                    style={{ display: 'block', width: '100%', marginTop: 4 }}
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      )}

      <div style={{ marginTop: 32, display: 'flex', gap: 12 }}>
        {step > 1 && (
          <button onClick={prev} style={{ padding: '10px 16px' }}>
            Back
          </button>
        )}
        <button onClick={next} style={{ padding: '10px 16px' }}>
          {step === 2 ? 'Save & Continue' : 'Continue'}
        </button>
      </div>

      <div style={{ marginTop: 32, background: '#f4f4f4', padding: 12, borderRadius: 6 }}>
        <strong>Debug data:</strong>
        <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(data, null, 2)}</pre>
      </div>
    </div>
  );
}