import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  Modal,
  FlatList,
  Dimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Simple icon components (replacing lucide-react)
const SearchIcon = () => (
  <Text style={styles.icon}>🔍</Text>
);

const PlusIcon = () => (
  <Text style={styles.icon}>➕</Text>
);

const EditIcon = () => (
  <Text style={styles.icon}>✏️</Text>
);

const DeleteIcon = () => (
  <Text style={styles.icon}>🗑️</Text>
);

const EyeIcon = () => (
  <Text style={styles.icon}>👁️</Text>
);

const UsersIcon = () => (
  <Text style={styles.icon}>👥</Text>
);

const PersonelTakipApp = () => {
  const [personeller, setPersoneller] = useState([
    {
      id: 1,
      ad: "Ahmet Yılmaz",
      pozisyon: "Yazılım Geliştirici",
      departman: "IT",
      maas: 15000,
      iseBaslamaTarihi: "2023-01-15",
      telefon: "0532 123 4567",
      email: "ahmet.yilmaz@sirket.com",
      durum: "Aktif"
    },
    {
      id: 2,
      ad: "Fatma Kaya",
      pozisyon: "İnsan Kaynakları Uzmanı",
      departman: "İK",
      maas: 12000,
      iseBaslamaTarihi: "2022-03-10",
      telefon: "0533 987 6543",
      email: "fatma.kaya@sirket.com",
      durum: "Aktif"
    },
    {
      id: 3,
      ad: "Mehmet Öz",
      pozisyon: "Muhasebe Uzmanı",
      departman: "Finans",
      maas: 11000,
      iseBaslamaTarihi: "2023-06-01",
      telefon: "0534 456 7890",
      email: "mehmet.oz@sirket.com",
      durum: "İzinli"
    }
  ]);

  const [aramaMetni, setAramaMetni] = useState('');
  const [seciliDepartman, setSeciliDepartman] = useState('');
  const [modalAcik, setModalAcik] = useState(false);
  const [detayModalAcik, setDetayModalAcik] = useState(false);
  const [duzenlemeModu, setDuzenlemeModu] = useState(false);
  const [secilenPersonel, setSecilenPersonel] = useState(null);
  const [yeniPersonel, setYeniPersonel] = useState({
    ad: '',
    pozisyon: '',
    departman: '',
    maas: '',
    iseBaslamaTarihi: '',
    telefon: '',
    email: '',
    durum: 'Aktif'
  });

  // Load data from AsyncStorage on app start
  useEffect(() => {
    loadData();
  }, []);

  // Save data to AsyncStorage whenever personeller changes
  useEffect(() => {
    saveData();
  }, [personeller]);

  const loadData = async () => {
    try {
      const savedData = await AsyncStorage.getItem('personeller');
      if (savedData) {
        setPersoneller(JSON.parse(savedData));
      }
    } catch (error) {
      console.error('Veri yüklenirken hata:', error);
    }
  };

  const saveData = async () => {
    try {
      await AsyncStorage.setItem('personeller', JSON.stringify(personeller));
    } catch (error) {
      console.error('Veri kaydedilirken hata:', error);
    }
  };

  const departmanlar = [...new Set(personeller.map(p => p.departman))];

  const filtrelenmisPersoneller = personeller.filter(personel => {
    const aramaUygun = personel.ad.toLowerCase().includes(aramaMetni.toLowerCase()) ||
                      personel.pozisyon.toLowerCase().includes(aramaMetni.toLowerCase()) ||
                      personel.email.toLowerCase().includes(aramaMetni.toLowerCase());
    const departmanUygun = seciliDepartman === '' || personel.departman === seciliDepartman;
    return aramaUygun && departmanUygun;
  });

  const handleSubmit = () => {
    if (!yeniPersonel.ad || !yeniPersonel.pozisyon || !yeniPersonel.departman) {
      Alert.alert('Hata', 'Lütfen tüm alanları doldurun');
      return;
    }

    if (duzenlemeModu) {
      setPersoneller(personeller.map(p => 
        p.id === secilenPersonel.id ? { ...yeniPersonel, id: secilenPersonel.id, maas: Number(yeniPersonel.maas) } : p
      ));
      setDuzenlemeModu(false);
    } else {
      const yeniId = Math.max(...personeller.map(p => p.id)) + 1;
      setPersoneller([...personeller, { ...yeniPersonel, id: yeniId, maas: Number(yeniPersonel.maas) }]);
    }
    
    setModalAcik(false);
    resetForm();
  };

  const resetForm = () => {
    setYeniPersonel({
      ad: '',
      pozisyon: '',
      departman: '',
      maas: '',
      iseBaslamaTarihi: '',
      telefon: '',
      email: '',
      durum: 'Aktif'
    });
    setSecilenPersonel(null);
  };

  const handleDuzenle = (personel) => {
    setSecilenPersonel(personel);
    setYeniPersonel({...personel, maas: personel.maas.toString()});
    setDuzenlemeModu(true);
    setModalAcik(true);
  };

  const handleSil = (id) => {
    Alert.alert(
      'Personel Sil',
      'Bu personeli silmek istediğinizden emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        { text: 'Sil', style: 'destructive', onPress: () => {
          setPersoneller(personeller.filter(p => p.id !== id));
        }}
      ]
    );
  };

  const handleDetayGor = (personel) => {
    setSecilenPersonel(personel);
    setDetayModalAcik(true);
  };

  const getDurumRengi = (durum) => {
    switch (durum) {
      case 'Aktif': return styles.durumAktif;
      case 'İzinli': return styles.durumIzinli;
      case 'Ayrıldı': return styles.durumAyrildi;
      default: return styles.durumDefault;
    }
  };

  const toplamPersonel = personeller.length;
  const aktifPersonel = personeller.filter(p => p.durum === 'Aktif').length;
  const ortalamaMaas = Math.round(personeller.reduce((sum, p) => sum + p.maas, 0) / personeller.length);

  const renderPersonelItem = ({ item }) => (
    <View style={styles.personelCard}>
      <View style={styles.personelInfo}>
        <Text style={styles.personelAd}>{item.ad}</Text>
        <Text style={styles.personelPozisyon}>{item.pozisyon}</Text>
        <Text style={styles.personelDepartman}>{item.departman}</Text>
        <Text style={styles.personelMaas}>{item.maas.toLocaleString('tr-TR')}₺</Text>
        <View style={[styles.durumBadge, getDurumRengi(item.durum)]}>
          <Text style={styles.durumText}>{item.durum}</Text>
        </View>
      </View>
      <View style={styles.actionButtons}>
        <TouchableOpacity onPress={() => handleDetayGor(item)} style={styles.actionButton}>
          <EyeIcon />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleDuzenle(item)} style={styles.actionButton}>
          <EditIcon />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleSil(item.id)} style={styles.actionButton}>
          <DeleteIcon />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <UsersIcon />
          <Text style={styles.headerTitle}>Personel Takip</Text>
        </View>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => setModalAcik(true)}
        >
          <PlusIcon />
          <Text style={styles.addButtonText}>Yeni</Text>
        </TouchableOpacity>
      </View>

      {/* İstatistikler */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{toplamPersonel}</Text>
          <Text style={styles.statLabel}>Toplam</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{aktifPersonel}</Text>
          <Text style={styles.statLabel}>Aktif</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{ortalamaMaas.toLocaleString('tr-TR')}₺</Text>
          <Text style={styles.statLabel}>Ort. Maaş</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{departmanlar.length}</Text>
          <Text style={styles.statLabel}>Departman</Text>
        </View>
      </ScrollView>

      {/* Arama */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <SearchIcon />
          <TextInput
            style={styles.searchInput}
            placeholder="Personel ara..."
            value={aramaMetni}
            onChangeText={setAramaMetni}
          />
        </View>
      </View>

      {/* Personel Listesi */}
      <FlatList
        data={filtrelenmisPersoneller}
        renderItem={renderPersonelItem}
        keyExtractor={(item) => item.id.toString()}
        style={styles.personelList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <UsersIcon />
            <Text style={styles.emptyText}>Personel bulunamadı</Text>
          </View>
        }
      />

      {/* Personel Ekleme/Düzenleme Modal */}
      <Modal visible={modalAcik} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {duzenlemeModu ? 'Personel Düzenle' : 'Yeni Personel Ekle'}
            </Text>
            
            <ScrollView style={styles.formContainer}>
              <TextInput
                style={styles.input}
                placeholder="Ad Soyad"
                value={yeniPersonel.ad}
                onChangeText={(text) => setYeniPersonel({...yeniPersonel, ad: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Pozisyon"
                value={yeniPersonel.pozisyon}
                onChangeText={(text) => setYeniPersonel({...yeniPersonel, pozisyon: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Departman"
                value={yeniPersonel.departman}
                onChangeText={(text) => setYeniPersonel({...yeniPersonel, departman: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Maaş"
                value={yeniPersonel.maas}
                onChangeText={(text) => setYeniPersonel({...yeniPersonel, maas: text})}
                keyboardType="numeric"
              />
              
              <TextInput
                style={styles.input}
                placeholder="Telefon"
                value={yeniPersonel.telefon}
                onChangeText={(text) => setYeniPersonel({...yeniPersonel, telefon: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Email"
                value={yeniPersonel.email}
                onChangeText={(text) => setYeniPersonel({...yeniPersonel, email: text})}
                keyboardType="email-address"
              />
              
              <TextInput
                style={styles.input}
                placeholder="İşe Başlama Tarihi (YYYY-MM-DD)"
                value={yeniPersonel.iseBaslamaTarihi}
                onChangeText={(text) => setYeniPersonel({...yeniPersonel, iseBaslamaTarihi: text})}
              />
            </ScrollView>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setModalAcik(false);
                  setDuzenlemeModu(false);
                  resetForm();
                }}
              >
                <Text style={styles.cancelButtonText}>İptal</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSubmit}
              >
                <Text style={styles.saveButtonText}>
                  {duzenlemeModu ? 'Güncelle' : 'Kaydet'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Detay Modal */}
      <Modal visible={detayModalAcik} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Personel Detayları</Text>
            
            {secilenPersonel && (
              <ScrollView style={styles.detailContainer}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Ad Soyad:</Text>
                  <Text style={styles.detailValue}>{secilenPersonel.ad}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Pozisyon:</Text>
                  <Text style={styles.detailValue}>{secilenPersonel.pozisyon}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Departman:</Text>
                  <Text style={styles.detailValue}>{secilenPersonel.departman}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Maaş:</Text>
                  <Text style={styles.detailValue}>{secilenPersonel.maas.toLocaleString('tr-TR')}₺</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Telefon:</Text>
                  <Text style={styles.detailValue}>{secilenPersonel.telefon}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Email:</Text>
                  <Text style={styles.detailValue}>{secilenPersonel.email}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>İşe Başlama:</Text>
                  <Text style={styles.detailValue}>{secilenPersonel.iseBaslamaTarihi}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Durum:</Text>
                  <View style={[styles.durumBadge, getDurumRengi(secilenPersonel.durum)]}>
                    <Text style={styles.durumText}>{secilenPersonel.durum}</Text>
                  </View>
                </View>
              </ScrollView>
            )}
            
            <TouchableOpacity 
              style={[styles.modalButton, styles.closeButton]}
              onPress={() => {
                setDetayModalAcik(false);
                setSecilenPersonel(null);
              }}
            >
              <Text style={styles.closeButtonText}>Kapat</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  icon: {
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#ffffff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 8,
    color: '#2563eb',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2563eb',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    marginLeft: 4,
  },
  statsContainer: {
    padding: 16,
  },
  statCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 8,
    marginRight: 12,
    minWidth: 100,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingHorizontal: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    paddingLeft: 8,
    fontSize: 16,
  },
  personelList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  personelCard: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  personelInfo: {
    flex: 1,
  },
  personelAd: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  personelPozisyon: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  personelDepartman: {
    fontSize: 14,
    color: '#6b7280',
  },
  personelMaas: {
    fontSize: 14,
    fontWeight: '600',
    color: '#059669',
    marginTop: 4,
  },
  durumBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  durumText: {
    fontSize: 12,
    fontWeight: '600',
  },
  durumAktif: {
    backgroundColor: '#d1fae5',
  },
  durumIzinli: {
    backgroundColor: '#fef3c7',
  },
  durumAyrildi: {
    backgroundColor: '#fee2e2',
  },
  durumDefault: {
    backgroundColor: '#f3f4f6',
  },
  actionButtons: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    width: width * 0.9,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
    textAlign: 'center',
  },
  formContainer: {
    maxHeight: 300,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: '#ffffff',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f3f4f6',
    marginRight: 8,
  },
  cancelButtonText: {
    color: '#374151',
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#2563eb',
    marginLeft: 8,
  },
  saveButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  closeButton: {
    backgroundColor: '#f3f4f6',
    marginTop: 16,
  },
  closeButtonText: {
    color: '#374151',
    fontWeight: '600',
  },
  detailContainer: {
    maxHeight: 300,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  detailValue: {
    fontSize: 14,
    color: '#1f2937',
    flex: 1,
    textAlign: 'right',
  },
});

export default PersonelTakipApp;