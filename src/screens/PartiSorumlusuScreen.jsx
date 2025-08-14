import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { MapContainer, TileLayer, GeoJSON } from 'react-leaflet';
import './sehir.css';
import istanbulGeoJSON from '../data/istanbul-districts.json';
import bulutIcon from '../images/bulut.png';
import gunesIcon from '../images/gunes.png';
import yagmurIcon from '../images/yagmur.png';
import digerIcon from '../images/diger.png';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend);

export default function PartiSorumlusuScreen({ user, onLogout }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sehirAdi, setSehirAdi] = useState('');
  const [sandiklar, setSandiklar] = useState({});
  const [activeIlce, setActiveIlce] = useState(null);
  const [activeOkul, setActiveOkul] = useState(null);
  const [activeSandik, setActiveSandik] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isDistrictModalOpen, setIsDistrictModalOpen] = useState(false);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [partiAdi, setPartiAdi] = useState('');
  const [activeSehir, setActiveSehir] = useState(null);


  const sidebarRef = useRef(null);
  const modalRef = useRef(null);

  useEffect(() => {
    const leafletLink = document.createElement('link');
    leafletLink.rel = 'stylesheet';
    leafletLink.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(leafletLink);

    const fontLink = document.createElement('link');
    fontLink.rel = 'stylesheet';
    fontLink.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap';
    document.head.appendChild(fontLink);

    return () => {
      document.head.removeChild(leafletLink);
      document.head.removeChild(fontLink);
    };
  }, []);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const res = await axios.get(`http://192.168.1.172:3001/api/parti-sorumlusu/${user.id}/sandiklar`);
        setSehirAdi(res.data.sehir_adi || '');
        setPartiAdi(res.data.parti_adi || '');
        setSandiklar(res.data.sandiklar || {});
        console.log('Sandıklar yüklendi:', res.data.sandiklar);
      } catch (err) {
        setError('Sunucudan veri alınamadı.');
        console.error('API hatası:', err);
      }
      setLoading(false);
    }
    fetchData();
  }, [user.id]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (isSidebarOpen && sidebarRef.current && !sidebarRef.current.contains(event.target)) {
        setIsSidebarOpen(false);
      }
      if (isDistrictModalOpen && modalRef.current && !modalRef.current.contains(event.target)) {
        closeDistrictModal();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSidebarOpen, isDistrictModalOpen]);

  useEffect(() => {
    console.log('GeoJSON ilçeleri:', istanbulGeoJSON.features.map(f => f.properties.display_name));
    console.log('Sandıklar şehirleri:', Object.keys(sandiklar));
  }, [sandiklar]);

  function handleIlClick(sehir) {
    setActiveSehir(sehir === activeSehir ? null : sehir);
    setActiveIlce(null);
    setActiveOkul(null);
    setActiveSandik(null);
  }

  function handleIlceClick(sehir, ilce) {
    setActiveSehir(sehir);
    setActiveIlce(ilce === activeIlce ? null : ilce);
    setActiveOkul(null);
    setActiveSandik(null);
  }

  function handleOkulClick(okul) {
    setActiveOkul(okul === activeOkul ? null : okul);
    setActiveSandik(null);
  }

  function handleSandikClick(sandik) {
    setActiveSandik(sandik);
  }

  function handleBack() {
    setActiveSandik(null);
  }

  function toggleSidebar() {
    setIsSidebarOpen(!isSidebarOpen);
  }

  function openLogoutConfirm() {
    setIsLogoutConfirmOpen(true);
  }

  function closeLogoutConfirm() {
    setIsLogoutConfirmOpen(false);
  }

  function confirmLogout() {
    setIsLogoutConfirmOpen(false);
    onLogout();
  }

  function openDistrictModal(ilce) {
    setSelectedDistrict(ilce);
    setIsDistrictModalOpen(true);
  }

  function closeDistrictModal() {
    setIsDistrictModalOpen(false);
    setSelectedDistrict(null);
  }

  const normalizeIlceName = (displayName) => {
    const ilceName = displayName.split(',')[0].trim();
    const nameMap = {
      'Buyukcekmece': 'Büyükçekmece',
      'Besiktas': 'Beşiktaş',
      'Kadikoy': 'Kadıköy',
      'Sisli': 'Şişli',
      'Uskudar': 'Üsküdar',
      'Fatih': 'Fatih',
      'Eyup': 'Eyüp',
      'Beyoglu': 'Beyoğlu',
    };
    const normalized = nameMap[ilceName] || ilceName;
    return normalized;
  };

  const getDistrictVotes = (ilce) => {
    if (!activeSehir || !sandiklar[activeSehir] || !sandiklar[activeSehir][ilce]) {
      console.log(`Hata: ${ilce} için sandık verisi bulunamadı`);
      return null;
    }
    const voteTotals = {
      a_partisi: 0,
      b_partisi: 0,
      c_partisi: 0,
      diger: 0,
      a_partisi_adi: '',
      b_partisi_adi: '',
      c_partisi_adi: '',
      diger_partisi_adi: '',
      sandiklar: [],
    };
    Object.values(sandiklar[activeSehir][ilce]).forEach((okul) => {
      okul.forEach((sandik) => {
        voteTotals.a_partisi += sandik.a_partisi || 0;
        voteTotals.b_partisi += sandik.b_partisi || 0;
        voteTotals.c_partisi += sandik.c_partisi || 0;
        voteTotals.diger += sandik.diger || 0;
        voteTotals.a_partisi_adi = sandik.a_partisi_adi || '';
        voteTotals.b_partisi_adi = sandik.b_partisi_adi || '';
        voteTotals.c_partisi_adi = sandik.c_partisi_adi || '';
        voteTotals.diger_partisi_adi = sandik.diger_partisi_adi || '';
        voteTotals.sandiklar.push({
          sandik_no: sandik.sandik_no,
          a_partisi: sandik.a_partisi,
          b_partisi: sandik.b_partisi,
          c_partisi: sandik.c_partisi,
          diger: sandik.diger,
          kayitli_secmen: sandik.kayitli_secmen,
          kullanilan_oy: sandik.kullanilan_oy,
        });
      });
    });
    return voteTotals;
  };

  function exportToExcel() {
    const headers = ['Şehir', 'İlçe', 'Okul', 'Sandık No', 'Kayıtlı Seçmen', 'Kullanılan Oy', 'A Partisi', 'B Partisi', 'C Partisi', 'Diğer'];
    const rows = [];
    Object.keys(sandiklar).forEach((sehir) => {
      Object.keys(sandiklar[sehir]).forEach((ilce) => {
        Object.keys(sandiklar[sehir][ilce]).forEach((okul) => {
          sandiklar[sehir][ilce][okul].forEach((sandik) => {
            rows.push([
              `"${sehir}"`,
              `"${ilce}"`,
              `"${okul}"`,
              sandik.sandik_no,
              sandik.kayitli_secmen || 0,
              sandik.kullanilan_oy || 0,
              `"${sandik.a_partisi_adi}: ${sandik.a_partisi || 0}"`,
              `"${sandik.b_partisi_adi}: ${sandik.b_partisi || 0}"`,
              `"${sandik.c_partisi_adi}: ${sandik.c_partisi || 0}"`,
              `"${sandik.diger_partisi_adi}: ${sandik.diger || 0}"`,
            ]);
          });
        });
      });
    });

    const csvContent = [
      '\uFEFF' + headers.join(','),
      ...rows.map(row => row.join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${sehirAdi}_sandik_verileri.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const geoJsonStyle = {
    fillColor: '#14b8a6',
    weight: 2,
    opacity: 1,
    color: 'white',
    fillOpacity: 0.7,
  };

  const onEachFeature = (feature, layer) => {
  const ilceName = normalizeIlceName(feature.properties.display_name);

  const ilceSandiklar = sandiklar[activeSehir]?.[ilceName];

  if (ilceSandiklar) {
    let foundSandik = null;
    outer: for (const okul of Object.values(ilceSandiklar)) {
      for (const sandik of okul) {
        foundSandik = sandik;
        break outer;
      }
    }

    if (foundSandik) {
      const tooltipContent = `
        <div class="map-tooltip">
          <h3>${ilceName}</h3>
          <p><strong>${foundSandik.a_partisi_adi}:</strong> ${foundSandik.a_partisi} Oy</p>
          <p><strong>${foundSandik.b_partisi_adi}:</strong> ${foundSandik.b_partisi} Oy</p>
          <p><strong>${foundSandik.c_partisi_adi}:</strong> ${foundSandik.c_partisi} Oy</p>
          <p><strong>${foundSandik.diger_partisi_adi}:</strong> ${foundSandik.diger} Oy</p>
        </div>
      `;

      layer.bindTooltip(tooltipContent, { sticky: true });

      layer.on({
        mouseover: (e) => e.target.setStyle({ fillColor: '#f43f5e', fillOpacity: 0.9 }),
        mouseout: (e) => e.target.setStyle(geoJsonStyle),
        click: () => {
          setActiveIlce(ilceName); 
          handleSandikClick(foundSandik); 
        },
      });
    } else {
      layer.on({
        click: () => {
          console.log('Sandık bulunamadı:', ilceName);
        },
      });
    }
  } else {
    console.log(`Veri yok: ${ilceName}`);
  }
};


  const chartData = (data) =>
    data
      ? {
          labels: [data.a_partisi_adi, data.b_partisi_adi, data.c_partisi_adi, data.diger_partisi_adi],
          datasets: [
            {
              data: [data.a_partisi, data.b_partisi, data.c_partisi, data.diger],
              backgroundColor: ['#14b8a6', '#f43f5e', '#8b5cf6', '#6b7280'],
              borderColor: ['#ffffff', '#ffffff', '#ffffff', '#ffffff'],
              borderWidth: 1,
            },
          ],
        }
      : {};

  const pieOptions = {
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: { size: 14 },
          color: '#4B0082',
        },
      },
      title: {
        display: true,
        text: 'Parti Oy Dağılımı (Pasta)',
        color: '#4B0082',
        font: { size: 16 },
      },
    },
  };

  const barOptions = {
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: 'Parti Oy Dağılımı (Çubuk)',
        color: '#4B0082',
        font: { size: 16 },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { color: '#4B0082' },
      },
      x: {
        ticks: { color: '#4B0082' },
      },
    },
  };

  if (loading) return <div className="container">Yükleniyor...</div>;
  if (error) return <div className="container error">{error}</div>;

  if (activeSandik) {
    return (
      <div className="modal-backdrop">
        <div className="district-modal sandik-modal" ref={modalRef}>
          <button className="back-button modal-back-button" onClick={handleBack}>← Geri</button>
          <h2>Sandık No: {activeSandik.sandik_no}</h2>
          <div className="sandik-detay-container">
            <div className="sandik-details">
              <p><strong>Kayıtlı Seçmen:</strong> {activeSandik.kayitli_secmen}</p>
              <p><strong>Kullanılan Oy:</strong> {activeSandik.kullanilan_oy}</p>
              <p>
                <img src={gunesIcon} alt="Party A Logo" className="party-logo" />
                <strong>{activeSandik.a_partisi_adi}:</strong> {activeSandik.a_partisi} Oy
              </p>
              <p>
                <img src={bulutIcon} alt="Party B Logo" className="party-logo" />
                <strong>{activeSandik.b_partisi_adi}:</strong> {activeSandik.b_partisi} Oy
              </p>
              <p>
                <img src={yagmurIcon} alt="Party C Logo" className="party-logo" />
                <strong>{activeSandik.c_partisi_adi}:</strong> {activeSandik.c_partisi} Oy
              </p>
              <p>
                <img src={digerIcon} alt="Other Party Logo" className="party-logo" />
                <strong>{activeSandik.diger_partisi_adi}:</strong> {activeSandik.diger} Oy
              </p>
            </div>
            <div className="sandik-charts">
              <div className="chart-container">
                <Doughnut data={chartData(activeSandik)} options={pieOptions} />
              </div>
              <div className="chart-container">
                <Bar data={chartData(activeSandik)} options={barOptions} />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="header-bar">
        <button className="sidebar-toggle-btn" onClick={toggleSidebar}>
          ☰
        </button>
        <div className="header-text">
          <h1>Hoş Geldiniz, {user.name} {user.surname}</h1>
          <p className="header-subtitle">{partiAdi} Parti Sorumlusu</p>
        </div>
        <button className="export-button" onClick={exportToExcel}>Excel Olarak İndir</button>
      </div>

      <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`} ref={sidebarRef}>
        <div className="sidebar-content">
          <h2>Hoş Geldiniz</h2>
          <p>{user.name} {user.surname}</p>
          <button className="logout-btn" onClick={openLogoutConfirm}>Çıkış Yap</button>
        </div>
      </div>

      {isLogoutConfirmOpen && (
        <div className="modal-backdrop">
          <div className="modal">
            <p>Çıkmak istediğinize emin misiniz?</p>
            <div className="modal-buttons">
              <button className="btn btn-cancel" onClick={closeLogoutConfirm}>İptal</button>
              <button className="btn btn-confirm" onClick={confirmLogout}>Evet</button>
            </div>
          </div>
        </div>
      )}

      {isDistrictModalOpen && selectedDistrict && (
        <div className="modal-backdrop">
          <div className="district-modal" ref={modalRef}>
            <button className="back-button modal-back-button" onClick={closeDistrictModal}>← Geri</button>
            <h2>{selectedDistrict} Toplam Oy Dağılımı</h2>
            <div className="district-modal-content">
              <div className="district-sandik-list">
                <h3>Okullar ve Sandıklar</h3>
                {sandiklar[activeSehir] && sandiklar[activeSehir][selectedDistrict] && Object.keys(sandiklar[activeSehir][selectedDistrict]).length > 0 ? (
                  Object.keys(sandiklar[activeSehir][selectedDistrict]).map((okul) => (
                    <div key={okul} className="sandik-item">
                      <strong>{okul}</strong>
                      <ul>
                        {sandiklar[activeSehir][selectedDistrict][okul].map((sandik) => (
                          <li key={sandik.sandik_no}>Sandık No: {sandik.sandik_no}</li>
                        ))}
                      </ul>
                    </div>
                  ))
                ) : (
                  <p>Bu ilçede sandık verisi bulunamadı.</p>
                )}
              </div>
              <div className="district-charts">
                {getDistrictVotes(selectedDistrict) ? (
                  <>
                    <div className="chart-container">
                      <Doughnut data={chartData(getDistrictVotes(selectedDistrict))} options={pieOptions} />
                    </div>
                    <div className="chart-container">
                      <Bar data={chartData(getDistrictVotes(selectedDistrict))} options={barOptions} />
                    </div>
                  </>
                ) : (
                  <p>Grafik verisi mevcut değil.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="container">
        <div className="map-container">
          <MapContainer
            center={[41.0082, 28.9784]}
            zoom={10}
            style={{ height: '400px', width: '100%' }}
            className="istanbul-map"
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            <GeoJSON
              data={istanbulGeoJSON}
              style={geoJsonStyle}
              onEachFeature={onEachFeature}
            />
          </MapContainer>
        </div>

        <div className="selection-section">
<div className="selection-card">
  <h3>Şehirler</h3>
  <div className="sehir-buttons">
    {Object.keys(sandiklar).map(sehir => (
      <button
        key={sehir}
        className={`sehir-button ${activeSehir === sehir ? 'active' : ''}`}
        onClick={() => {
          setActiveSehir(sehir === activeSehir ? null : sehir);
          setActiveIlce(null);
          setActiveOkul(null);
          setActiveSandik(null);
        }}
      >
        {sehir}
      </button>
    ))}
  </div>
</div>

{activeSehir && (
  <div className="selection-card">
    <h3>{activeSehir} - İlçeler</h3>
    <div className="ilce-buttons">
      {Object.keys(sandiklar[activeSehir]).map(ilce => (
        <button
          key={ilce}
          className={`ilce-button ${activeIlce === ilce ? 'active' : ''}`}
          onClick={() => {
            setActiveIlce(ilce === activeIlce ? null : ilce);
            setActiveOkul(null);
            setActiveSandik(null);
          }}
        >
          {ilce}
        </button>
      ))}
    </div>
  </div>
)}

{activeIlce && (
  <div className="selection-card">
    <h3>{activeIlce} - Okullar</h3>
    <div className="okul-buttons">
      {Object.keys(sandiklar[activeSehir][activeIlce]).map(okul => (
        <button
          key={okul}
          className={`okul-button ${activeOkul === okul ? 'active' : ''}`}
          onClick={() => setActiveOkul(okul)}
        >
          {okul}
        </button>
      ))}
    </div>
  </div>
)}

{activeIlce && activeOkul && (
  <div className="selection-card">
    <h3>{activeOkul} - Sandıklar</h3>
    <div className="sandik-buttons">
      {sandiklar[activeSehir][activeIlce][activeOkul].map(sandik => (
        <button
          key={sandik.sandik_id}
          className="sandik-button"
          onClick={() => handleSandikClick(sandik)}
        >
          Sandık No: {sandik.sandik_no}
        </button>
      ))}
    </div>
  </div>
)}

        </div>
      </div>
    </>
  );
}