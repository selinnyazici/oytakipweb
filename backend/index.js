const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'secim',
  password: 'Selin53715',
  port: 5432,
});

app.post('/api/login', async (req, res) => {
  const { phone, password } = req.body;
  try {
    const result = await pool.query(
      'SELECT * FROM users WHERE phone = $1 AND passwords = $2',
      [phone, password]
    );
    const user = result.rows[0];
    if (!user) return res.status(401).json({ message: 'Telefon veya şifre yanlış' });
    if (![4, 5, 6].includes(user.role_id))
      return res.status(403).json({ message: 'Yetki bulunamadı' });

    res.json({
      message: 'Giriş başarılı',
      user: {
        id: user.id,
        phone: user.phone,
        name: user.isim || '',
        surname: user.soyisim || '',
        role: user.role_id,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Sunucu hatası' });
  }
});

app.get('/api/il-sorumlusu/:userId/sandiklar', async (req, res) => {
  const userId = req.params.userId;

  try {
    const result = await pool.query(
      `SELECT 
        u.id AS user_id,
        u.isim AS kullanici_adi,
        u.role_id,
        il_gorevlileri.sehir_id,
        sehirler.isim AS sehir_adi,
        ilceler.id AS ilce_id,
        ilceler.isim AS ilce_adi,
        s.okul_id,
        okullar.ad AS okul_adi,
        s.sandik_id,
        s.sandik_no,
        s.kayitli_secmen,
        s.kullanilan_oy,
        s.a_partisi,
        s.b_partisi,
        s.c_partisi,
        s.diger,
        pa.isim AS a_partisi_adi,
        pb.isim AS b_partisi_adi,
        pc.isim AS c_partisi_adi,
        pd.isim AS diger_partisi_adi,
        pa.logo_url AS a_logo_url,
        pb.logo_url AS b_logo_url,
        pc.logo_url AS c_logo_url,
        pd.logo_url AS diger_logo_url
      FROM users u
      JOIN il_gorevlileri ON il_gorevlileri.user_id = u.id
      JOIN sehirler ON sehirler.id = il_gorevlileri.sehir_id
      JOIN sandik_sonuclari s ON s.il_id = il_gorevlileri.sehir_id
      JOIN ilceler ON ilceler.id = s.ilce_id
      JOIN okullar ON okullar.id = s.okul_id
      LEFT JOIN partiler pa ON pa.kod_adi = 'a_partisi'
      LEFT JOIN partiler pb ON pb.kod_adi = 'b_partisi'
      LEFT JOIN partiler pc ON pc.kod_adi = 'c_partisi'
      LEFT JOIN partiler pd ON pd.kod_adi = 'diger'
      WHERE u.id = $1 AND u.role_id = 4`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Bu kullanıcıya ait veri bulunamadı.' });
    }

    const sehirAdi = result.rows[0].sehir_adi;
    const kullaniciAdi = result.rows[0].kullanici_adi;

    const grouped = {};

    result.rows.forEach(row => {
      if (!grouped[row.ilce_adi]) grouped[row.ilce_adi] = {};
      if (!grouped[row.ilce_adi][row.okul_adi]) grouped[row.ilce_adi][row.okul_adi] = [];

      grouped[row.ilce_adi][row.okul_adi].push({
        sandik_id: row.sandik_id,
        sandik_no: row.sandik_no,
        kayitli_secmen: row.kayitli_secmen,
        kullanilan_oy: row.kullanilan_oy,
        a_partisi: row.a_partisi,
        b_partisi: row.b_partisi,
        c_partisi: row.c_partisi,
        diger: row.diger,
        a_partisi_adi: row.a_partisi_adi,
        b_partisi_adi: row.b_partisi_adi,
        c_partisi_adi: row.c_partisi_adi,
        diger_partisi_adi: row.diger_partisi_adi,
        a_logo_url: row.a_logo_url,
        b_logo_url: row.b_logo_url,
        c_logo_url: row.c_logo_url,
        diger_logo_url: row.diger_logo_url,
      });
    });

    res.json({
      sehir_adi: sehirAdi,
      kullanici_adi: kullaniciAdi,
      sandiklar: grouped,
    });

  } catch (err) {
    console.error('İl sorumlusu sandık verisi alınamadı:', err);
    res.status(500).json({ message: 'Sunucu hatası' });
  }
});


app.get('/api/sandik/:sandikId', async (req, res) => {
  const { sandikId } = req.params;

  try {
    const result = await pool.query(
      `SELECT 
        s.*,
        pa.isim AS a_partisi_adi,
        pb.isim AS b_partisi_adi,
        pc.isim AS c_partisi_adi,
        pd.isim AS diger_partisi_adi,
        pa.logo_url AS a_logo_url,
        pb.logo_url AS b_logo_url,
        pc.logo_url AS c_logo_url,
        pd.logo_url AS diger_logo_url
      FROM sandik_sonuclari s
      LEFT JOIN partiler pa ON pa.kod_adi = 'a_partisi'
      LEFT JOIN partiler pb ON pb.kod_adi = 'b_partisi'
      LEFT JOIN partiler pc ON pc.kod_adi = 'c_partisi'
      LEFT JOIN partiler pd ON pd.kod_adi = 'diger'
      WHERE s.sandik_id = $1 OR s.sandik_no = $1`,
      [sandikId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Sandık bulunamadı' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Sandık detayı alınamadı:', err);
    res.status(500).json({ message: 'Sunucu hatası' });
  }
});

app.get('/api/parti-sorumlusu/:userId/sandiklar', async (req, res) => {
  const userId = req.params.userId;

  try {
    const result = await pool.query(
      `SELECT 
        user_id,
        kullanici_adi,
        role_id,
        sehir_id,
        sehir_adi,
        ilce_id,
        ilce_adi,
        okul_id,
        okul_adi,
        sandik_id,
        sandik_no,
        kayitli_secmen,
        kullanilan_oy,
        a_partisi,
        b_partisi,
        c_partisi,
        diger,
        a_partisi_adi,
        b_partisi_adi,
        c_partisi_adi,
        diger_partisi_adi,
        a_logo_url,
        b_logo_url,
        c_logo_url,
        diger_logo_url,
        parti_adi
      FROM parti_sorumlusu_view
      WHERE user_id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Bu kullanıcıya ait veri bulunamadı.' });
    }

    const sehirAdi = result.rows[0].sehir_adi;
    const kullaniciAdi = result.rows[0].kullanici_adi;
    const partiAdi = result.rows[0].parti_adi;

    const grouped = {};

    result.rows.forEach(row => {
      if (!grouped[row.sehir_adi]) grouped[row.sehir_adi] = {};
      if (!grouped[row.sehir_adi][row.ilce_adi]) grouped[row.sehir_adi][row.ilce_adi] = {};
      if (!grouped[row.sehir_adi][row.ilce_adi][row.okul_adi]) grouped[row.sehir_adi][row.ilce_adi][row.okul_adi] = [];

      grouped[row.sehir_adi][row.ilce_adi][row.okul_adi].push({
        sandik_id: row.sandik_id,
        sandik_no: row.sandik_no,
        kayitli_secmen: row.kayitli_secmen,
        kullanilan_oy: row.kullanilan_oy,
        a_partisi: row.a_partisi,
        b_partisi: row.b_partisi,
        c_partisi: row.c_partisi,
        diger: row.diger,
        a_partisi_adi: row.a_partisi_adi,
        b_partisi_adi: row.b_partisi_adi,
        c_partisi_adi: row.c_partisi_adi,
        diger_partisi_adi: row.diger_partisi_adi,
        a_logo_url: row.a_logo_url,
        b_logo_url: row.b_logo_url,
        c_logo_url: row.c_logo_url,
        diger_logo_url: row.diger_logo_url,
      });
    });

    res.json({
      sehir_adi: sehirAdi,
      kullanici_adi: kullaniciAdi,
      parti_adi: partiAdi,
      sandiklar: grouped,
    });

  } catch (err) {
    console.error('Parti sorumlusu sandık verisi alınamadı:', err);
    res.status(500).json({ message: 'Sunucu hatası' });
  }
});

app.post('/api/admin/kullanici-ekle', async (req, res) => {
  const { role_id, yeniKullanici } = req.body;

  if (role_id !== 6) {
    return res.status(403).json({ error: 'Erişim reddedildi' });
  }

  try {
    const {
      id,
      phone,
      passwords,
      role_id: kullaniciRole,
      isim,
      soyisim,
      bolge_adi,
    } = yeniKullanici;

    await pool.query(
      `INSERT INTO users (id, phone, passwords, role_id, isim, soyisim, bolge_adi, bolge_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NULL)`,
      [id, phone, passwords, kullaniciRole, isim, soyisim, bolge_adi]
    );

    res.json({ message: 'Kullanıcı başarıyla eklendi' });
  } catch (err) {
    console.error('Kullanıcı ekleme hatası:', err);
    res.status(500).json({ error: 'Kullanıcı eklenemedi' });
  }
});

app.post('/api/admin/kullanici-sil', async (req, res) => {
  const { role_id, alinan_tel, alinan_sifre } = req.body;

  if (role_id !== 6) {
    return res.status(403).json({ error: 'Erişim reddedildi' });
  }

  try {
    const result = await pool.query(
      `DELETE FROM users WHERE phone = $1 AND passwords = $2`,
      [alinan_tel, alinan_sifre]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı veya zaten silinmiş.' });
    }

    res.json({ message: 'Kullanıcı başarıyla silindi' });
  } catch (err) {
    console.error('Kullanıcı silme hatası:', err);
    res.status(500).json({ error: 'Kullanıcı silinemedi' });
  }
});


app.listen(3001, () => {
  console.log('Backend 3001 portunda çalışıyor');
});
