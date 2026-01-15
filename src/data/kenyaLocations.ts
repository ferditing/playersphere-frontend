// Kenya Administrative Locations Data
// Structure: Country > County (47) > Constituency (290) > Ward/Sub-County

export interface KenyaLocation {
  counties: County[];
}

export interface County {
  name: string;
  constituencies: Constituency[];
}

export interface Constituency {
  name: string;
  wards: string[];
}

export const KENYA_COUNTIES: County[] = [
  {
    name: 'Baringo',
    constituencies: [
      { name: 'Baringo Central', wards: ['Kabarnet', 'Sacho', 'Tenges', 'Ewalel/Chapchap', 'Kapropita'] },
      { name: 'Baringo North', wards: ['Barwessa', 'Kabartonjo', 'Saimo-Kipsaraman', 'Saimo-Soi', 'Bartabwa'] },
      { name: 'Baringo South', wards: ['Marigat', 'Ilchamus', 'Mochongoi', 'Mukutani'] },
      { name: 'Eldama Ravine', wards: ['Eldama Ravine', 'Lembus', 'Lembus-Kwen', 'Ravine', 'Koibatek', 'Mumberes/Maji Mazuri'] },
      { name: 'Mogotio', wards: ['Mogotio', 'Emining', 'Kisanana'] },
      { name: 'Tiaty', wards: ['Tirioko', 'Kolowa', 'Ribkwo', 'Silale', 'Loiyamorok', 'Tangulbei/Korossi', 'Churo/Amaya'] }
    ]
  },
  {
    name: 'Bomet',
    constituencies: [
      { name: 'Bomet Central', wards: ['Silibwet Township', 'Ndaraweta', 'Singorwet', 'Chesoen', 'Mutarakwa'] },
      { name: 'Bomet East', wards: ['Merigi', 'Kembu', 'Longisa', 'Kipreres', 'Chemaner'] },
      { name: 'Chepalungu', wards: ['Kongasis', 'Nyangores', 'Sigor', 'Chebunyo', 'Siongiroi'] },
      { name: 'Konoin', wards: ['Chepchabas', 'Kimulot', 'Mogogosiek', 'Boito', 'Embomos'] },
      { name: 'Sotik', wards: ['Ndanai/Abosi', 'Chemagel', 'Kipsonoi', 'Kapletundo', 'Rongena/Manaret'] }
    ]
  },
  {
    name: 'Bungoma',
    constituencies: [
      { name: 'Bumula', wards: ['Bumula', 'Khasoko', 'Kabula', 'Kimaeti', 'South Bukusu', 'Siboti'] },
      { name: 'Kabuchai', wards: ['West Nalondo', 'Bwake/Luuya', 'Mukuyuni', 'East Kabuchai', 'West Kabuchai', 'Chwele/Kabula'] },
      { name: 'Kanduyi', wards: ['Khalaba', 'Bukembe West', 'Bukembe East', 'Township', 'Musikoma', 'East Sang\'alo', 'Marakaru/Tuuti', 'West Sang\'alo'] },
      { name: 'Kimilili', wards: ['Kimilili', 'Kibingei', 'Maeni', 'Kamukuywa'] },
      { name: 'Mt Elgon', wards: ['Cheptais', 'Chesikaki', 'Chepyuk', 'Kapkateny', 'Kaptama', 'Elgon'] },
      { name: 'Sirisia', wards: ['Namwela', 'Malakisi/South Kulisiru', 'Lwandanyi'] },
      { name: 'Tongaren', wards: ['Mbakalo', 'Naitiri/Kabuyefwe', 'Milima', 'Ndalu/Tabani', 'Tongaren', 'Soysambu/Mitua'] },
      { name: 'Webuye East', wards: ['Mihuu', 'Ndivisi', 'Maraka'] },
      { name: 'Webuye West', wards: ['Sitikho', 'Matulo', 'Bokoli', 'Misikhu'] }
    ]
  },
  {
    name: 'Busia',
    constituencies: [
      { name: 'Budalangi', wards: ['Bunyala South', 'Bunyala Central', 'Bunyala North', 'Bunyala West'] },
      { name: 'Butula', wards: ['Marachi West', 'Kingandole', 'Marachi Central', 'Marachi East', 'Marachi North', 'Elugulu'] },
      { name: 'Funyula', wards: ['Namboboto Nambuku', 'Nangina', 'Ageng\'a Nanguba', 'Bwiri'] },
      { name: 'Matayos', wards: ['Bukhayo East', 'Burumba', 'Bukhayo Central', 'Mayenje', 'Bukhayo North/Waltsi', 'Bukhayo West'] },
      { name: 'Nambale', wards: ['Nambale Township', 'Bukhayo South', 'Malaba South', 'Malaba Central', 'Malaba North'] },
      { name: 'Samia', wards: ['Nangoma', 'Agenga Ager', 'Bwiri'] },
      { name: 'Teso North', wards: ['Malaba Township', 'Angurai South', 'Angurai North', 'Angurai East', 'Amukura West', 'Amukura East', 'Amukura Central'] },
      { name: 'Teso South', wards: ['Chakol South', 'Chakol North', 'Amukura South', 'Amukura Central', 'Amukura East'] }
    ]
  },
  {
    name: 'Elgeyo-Marakwet',
    constituencies: [
      { name: 'Keiyo North', wards: ['Emsoo', 'Kamariny', 'Kapchemutwa', 'Tambach'] },
      { name: 'Keiyo South', wards: ['Kaptarakwa', 'Chepkorio', 'Soy North', 'Soy South', 'Kabiemit', 'Metkei'] },
      { name: 'Marakwet East', wards: ['Kapyego', 'Sambirir', 'Endo', 'Embobut/Embulot'] },
      { name: 'Marakwet West', wards: ['Lelan', 'Sengwer', 'Cherang\'any/Chebororwa', 'Moiben/Kuserwo', 'Kapsowar', 'Arror'] }
    ]
  },
  {
    name: 'Embu',
    constituencies: [
      { name: 'Manyatta', wards: ['Ruguru/Ngandori', 'Kithimu', 'Nginda', 'Mbeti North', 'Kirimari', 'Gaturi South', 'Gaturi North'] },
      { name: 'Mbeere North', wards: ['Nthawa', 'Muminji', 'Evurore', 'Mwea'] },
      { name: 'Mbeere South', wards: ['Mwea', 'Makima', 'Mbeti South', 'Mavuria', 'Kiambere'] },
      { name: 'Runyenjes', wards: ['Gaturi South', 'Kagaari South', 'Central Ward', 'Kagaari North', 'Kyeni North', 'Kyeni South'] }
    ]
  },
  {
    name: 'Garissa',
    constituencies: [
      { name: 'Balambala', wards: ['Balambala', 'Danyere', 'Jara Jara', 'Saka', 'Sankuri'] },
      { name: 'Dadaab', wards: ['Dertu', 'Dadaab', 'Labisley', 'Damajale', 'Liboi', 'Abakaile'] },
      { name: 'Fafi', wards: ['Bura', 'Dekaharia', 'Jarajila', 'Fafi', 'Nanighi'] },
      { name: 'Garissa Township', wards: ['Waberi', 'Galbet', 'Township', 'Iftin'] },
      { name: 'Ijara', wards: ['Ijara', 'Masalani', 'Sangailu', 'Hulugho'] },
      { name: 'Lagdera', wards: ['Modogashe', 'Benane', 'Goreale', 'Maalimin', 'Sabena', 'Baraki'] }
    ]
  },
  {
    name: 'Homa Bay',
    constituencies: [
      { name: 'Homa Bay Town', wards: ['Homa Bay Arujo', 'Homa Bay West', 'Homa Bay Central', 'Homa Bay East'] },
      { name: 'Kabondo Kasipul', wards: ['West Kabondo', 'East Kabondo', 'West Kasipul', 'South Kasipul'] },
      { name: 'Karachuonyo', wards: ['West Karachuonyo', 'North Karachuonyo', 'Kibiri', 'Wangchieng', 'Kendu Bay Town', 'Kanyaluo'] },
      { name: 'Kasipul', wards: ['West Kasipul', 'South Kasipul', 'Central Kasipul', 'East Kamagak', 'West Kamagak'] },
      { name: 'Mbita', wards: ['Mfangano Island', 'Rusinga Island', 'Kasgunga', 'Gembe', 'Lambwe'] },
      { name: 'Ndhiwa', wards: ['Kwabwai', 'Kanyadoto', 'Kanyikela', 'Kabuoch North', 'Kabuoch South/Pala', 'Kanyamwa Kologi', 'Kanyamwa Kosewe'] },
      { name: 'Rangwe', wards: ['West Gem', 'Central Gem', 'Kagan', 'Kochia'] },
      { name: 'Suba North', wards: ['Suba Central', 'Gwassi South', 'Gwassi North', 'Kaksingri West', 'Kaksingri East', 'Ruma-Kaksingri'] },
      { name: 'Suba South', wards: ['Gwassi South', 'Gwassi North', 'Kaksingri West'] }
    ]
  },
  {
    name: 'Isiolo',
    constituencies: [
      { name: 'Isiolo North', wards: ['Wabera', 'Bulla Pesa', 'Chari', 'Cherab', 'Ngare Mara', 'Burat', 'Oldonyiro'] },
      { name: 'Isiolo South', wards: ['Garbatulla', 'Kinna', 'Sericho'] }
    ]
  },
  {
    name: 'Kajiado',
    constituencies: [
      { name: 'Kajiado Central', wards: ['Purko', 'Ildamat', 'Dalalekutuk', 'Matapato North', 'Matapato South'] },
      { name: 'Kajiado East', wards: ['Kaputiei North', 'Kitengela', 'Oloosirkon/Sholinke', 'Kenyawa-Poka', 'Imaroro'] },
      { name: 'Kajiado North', wards: ['Olkeri', 'Ongata Rongai', 'Nkaimurunya', 'Oloolua', 'Ngong'] },
      { name: 'Kajiado South', wards: ['Entonet/Lenkism', 'Mbirikani/Eselenkei', 'Kuku', 'Rombo', 'Kimana'] },
      { name: 'Kajiado West', wards: ['Keekonyokie', 'Iloodokilani', 'Magadi', 'Ewuaso Oo Nkidong\'i', 'Mosiro'] }
    ]
  },
  {
    name: 'Kakamega',
    constituencies: [
      { name: 'Butere', wards: ['Marama West', 'Marama Central', 'Marama North', 'Marama South', 'Marenyo-Shianda'] },
      { name: 'Ikolomani', wards: ['Idakho South', 'Idakho East', 'Idakho North', 'Idakho Central'] },
      { name: 'Khwisero', wards: ['Kisa North', 'Kisa East', 'Kisa West', 'Kisa Central'] },
      { name: 'Likuyani', wards: ['Likuyani', 'Sango', 'Kongoni', 'Nzoia', 'Sinoko'] },
      { name: 'Lugari', wards: ['Mautuma', 'Lugari', 'Lumakanda', 'Chekalini', 'Chevaywa', 'Lwandeti'] },
      { name: 'Lurambi', wards: ['Butsotso East', 'Butsotso South', 'Butsotso Central', 'Shieywe', 'Mahiakalo', 'Shirere'] },
      { name: 'Malava', wards: ['West Kabras', 'Chemuche', 'East Kabras', 'Butali/Chegulo', 'Manda-Shivanga', 'South Kabras'] },
      { name: 'Matungu', wards: ['Koyonzo', 'Kholera', 'Khalaba', 'Mayoni', 'Namamali'] },
      { name: 'Mumias East', wards: ['East Wanga', 'Malaha/Isongo/Makunga', 'Lusheya/Lubinu'] },
      { name: 'Mumias West', wards: ['Mumias Central', 'Mumias North', 'Etenje', 'Musanda'] },
      { name: 'Navakholo', wards: ['Ingostse-Mathia', 'Shinoyi-Shikomari-Esumeyia', 'Bunyala West', 'Bunyala East', 'Bunyala Central'] },
      { name: 'Shinyalu', wards: ['Murhanda', 'Isukha North', 'Isukha Central', 'Isukha South', 'Isukha East', 'Isukha West'] }
    ]
  },
  {
    name: 'Kericho',
    constituencies: [
      { name: 'Ainamoi', wards: ['Kapsoit', 'Ainamoi', 'Kapkugerwet', 'Kipchebor', 'Kipchimchim', 'Kapsaos'] },
      { name: 'Belgut', wards: ['Kapsuser', 'Chemosot', 'Cheptororiet/Seretut', 'Chaik', 'Waldai', 'Kabianga'] },
      { name: 'Bureti', wards: ['Kisiara', 'Tebesonik', 'Cheboin', 'Litein', 'Kembu', 'Kapkatet'] },
      { name: 'Kipkelion East', wards: ['Londiani', 'Kedowa/Kimugul', 'Chepseon', 'Tendeno/Sorget'] },
      { name: 'Kipkelion West', wards: ['Kunyak', 'Kamasian', 'Kipkelion', 'Chilchila'] },
      { name: 'Sigowet/Soin', wards: ['Sigowet', 'Kaplelartet', 'Soliat', 'Soin'] }
    ]
  },
  {
    name: 'Kiambu',
    constituencies: [
      { name: 'Gatundu North', wards: ['Gituamba', 'Githobokoni', 'Chania', 'Mang\'u', 'Ting\'ang\'a'] },
      { name: 'Gatundu South', wards: ['Kiganjo', 'Ndarugu', 'Ngenda', 'Kirwara', 'Kanundu'] },
      { name: 'Githunguri', wards: ['Githunguri', 'Githiga', 'Ikinu', 'Ngewa', 'Komothai'] },
      { name: 'Juja', wards: ['Murera', 'Theta', 'Juja', 'Witeithie', 'Kalimoni'] },
      { name: 'Kabete', wards: ['Gitaru', 'Muguga', 'Nyadhuna', 'Kabete', 'Uthiru'] },
      { name: 'Kiambaa', wards: ['Cianda', 'Karuri', 'Ndenderu', 'Muchatha', 'Kihara'] },
      { name: 'Kiambu Town', wards: ['Township', 'Ting\'ang\'a', 'Ndumberi', 'Riabai'] },
      { name: 'Kikuyu', wards: ['Karai', 'Nachu', 'Sigona', 'Kikuyu', 'Kinoo'] },
      { name: 'Lari', wards: ['Kinale', 'Kijabe', 'Nyanduma', 'Kamburu', 'Lari/Kirenga'] },
      { name: 'Limuru', wards: ['Bibirioni', 'Limuru East', 'Limuru Central', 'Ndeiya', 'Ngecha Tigoni'] },
      { name: 'Ruiru', wards: ['Gitothua', 'Biashara', 'Gatongora', 'Kahawa Sukari', 'Kahawa Wendani', 'Kiuu', 'Mwiki', 'Mwihoko'] },
      { name: 'Thika Town', wards: ['Township', 'Kamenu', 'Hospital', 'Gatuanyaga', 'Ngoliba'] }
    ]
  },
  {
    name: 'Kilifi',
    constituencies: [
      { name: 'Ganze', wards: ['Bamba', 'Jaribuni', 'Sokoke', 'Ganze', 'Dungicha'] },
      { name: 'Kaloleni', wards: ['Mariakani', 'Kayafungo', 'Kaloleni', 'Mwanamwinga'] },
      { name: 'Kilifi North', wards: ['Tezo', 'Sokoni', 'Kibarani', 'Dabaso', 'Matsangoni', 'Watamu', 'Mnarani'] },
      { name: 'Kilifi South', wards: ['Junju', 'Mwarakaya', 'Shimo la Tewa', 'Chasimba', 'Mtepeni'] },
      { name: 'Magarini', wards: ['Marafa', 'Magarini', 'Gongoni', 'Adu', 'Garashi'] },
      { name: 'Malindi', wards: ['Jilore', 'Kakuyuni', 'Ganda', 'Malindi Town', 'Shella'] },
      { name: 'Rabai', wards: ['Mwawesa', 'Ruruma', 'Kambe/Ribe', 'Rabai/Kisurutini'] }
    ]
  },
  {
    name: 'Kirinyaga',
    constituencies: [
      { name: 'Gichugu', wards: ['Kabare', 'Baragwi', 'Njukiini', 'Ngariama', 'Karumandi'] },
      { name: 'Kirinyaga Central', wards: ['Mutithi', 'Kanyekiini', 'Kerugoya', 'Inoi'] },
      { name: 'Mwea', wards: ['Mutithi', 'Kangai', 'Wamumu', 'Nyangati', 'Murinduko', 'Gathigiriri', 'Tebere'] },
      { name: 'Ndia', wards: ['Mukure', 'Kiine', 'Kariti', 'Kibirigwi', 'Thiba', 'Karira'] }
    ]
  },
  {
    name: 'Kisii',
    constituencies: [
      { name: 'Bobasi', wards: ['Masige West', 'Masige East', 'Basi Central', 'Nyacheki', 'Basi Bogetaorio', 'Basi Chache', 'Basi Borabu/S.Mugirango B'] },
      { name: 'Bomachoge Borabu', wards: ['Bomariba', 'Bosoti/Sengera'] },
      { name: 'Bomachoge Chache', wards: ['Majoge Basi', 'Boochi/Tendere', 'Bosoti/Sengera'] },
      { name: 'Bonchari', wards: ['Tabaka', 'Bogiakumu', 'Boikanga', 'Bomorenda', 'Riana'] },
      { name: 'Kitutu Chache North', wards: ['Monyerero', 'Sensi', 'Marani', 'Kegogi'] },
      { name: 'Kitutu Chache South', wards: ['Bogusero', 'Bogeka', 'Nyakoe', 'Kitutu Central', 'Nyatieko'] },
      { name: 'Nyaribari Chache', wards: ['Bobaracho', 'Kisii Central', 'Keumbu', 'Kiogoro', 'Birongo', 'Ibeno'] },
      { name: 'Nyaribari Masaba', wards: ['Ichuni', 'Nyamasibi', 'Masimba', 'Gesusu', 'Kiamokama'] },
      { name: 'South Mugirango', wards: ['Boikang\'a', 'Bogetenga', 'Borabu/Chimoroni', 'Moticho', 'Getenga'] }
    ]
  },
  {
    name: 'Kisumu',
    constituencies: [
      { name: 'Kisumu Central', wards: ['Railways', 'Migosi', 'Shaurimoyo Kaloleni', 'Market Milimani', 'Kondele', 'Nyalenda B'] },
      { name: 'Kisumu East', wards: ['Kajulu', 'Kolwa East', 'Manyatta B', 'Nyalenda A', 'Kolwa Central'] },
      { name: 'Kisumu West', wards: ['South West Kisumu', 'Central Kisumu', 'Kisumu North', 'West Kisumu', 'North West Kisumu'] },
      { name: 'Muhoroni', wards: ['Muhoroni/Koru', 'Miwani', 'Ombeyi', 'Masogo/Nyang\'oma', 'Chemelil/Chemase'] },
      { name: 'Nyakach', wards: ['South West Nyakach', 'North Nyakach', 'Central Nyakach', 'West Nyakach', 'South East Nyakach'] },
      { name: 'Nyando', wards: ['East Kano/Wawidhi', 'Awasi/Onjiko', 'Ahero', 'Kabonyo/Kanyagwal', 'Kobura'] },
      { name: 'Seme', wards: ['West Seme', 'Central Seme', 'East Seme', 'North Seme'] }
    ]
  },
  {
    name: 'Kitui',
    constituencies: [
      { name: 'Kitui Central', wards: ['Miambani', 'Township', 'Kyangwithya West', 'Mulango', 'Kyangwithya East'] },
      { name: 'Kitui East', wards: ['Zombe/Mwitika', 'Chuluni', 'Nzambani', 'Voo/Kyamatu', 'Endau/Malalani', 'Mutito/Kaliku'] },
      { name: 'Kitui Rural', wards: ['Kisasi', 'Mbitini', 'Kwavonza/Yatta', 'Kanyangi'] },
      { name: 'Kitui South', wards: ['Ikanga/Kyatune', 'Mutomo', 'Mutha', 'Ikutha', 'Kanziko', 'Athi'] },
      { name: 'Kitui West', wards: ['Mutonguni', 'Kauwi', 'Matinyani', 'Kwa Mutonga/Kithumula'] },
      { name: 'Mwingi Central', wards: ['Central', 'Kivou', 'Nguni', 'Nuu', 'Mui', 'Waita'] },
      { name: 'Mwingi North', wards: ['Ngomeni', 'Kyuso', 'Mumoni', 'Tseikuru', 'Tharaka'] },
      { name: 'Mwingi West', wards: ['Kyome/Thaana', 'Nguutani', 'Migwani', 'Kiomo/Kyethani'] }
    ]
  },
  {
    name: 'Kwale',
    constituencies: [
      { name: 'Kinango', wards: ['Ndavaya', 'Puma', 'Kinango', 'Mackinnon Road', 'Chengoni/Samburu', 'Mwavumbo', 'Kasemeni'] },
      { name: 'Lunga Lunga', wards: ['Pongwe/Kikoneni', 'Dzombo', 'Mwereni', 'Vanga'] },
      { name: 'Matuga', wards: ['Tsimba Golini', 'Waa', 'Tiwi', 'Kubo South', 'Mkongani'] },
      { name: 'Msambweni', wards: ['Gombato Bongwe', 'Ukunda', 'Kinondo', 'Ramisi'] }
    ]
  },
  {
    name: 'Laikipia',
    constituencies: [
      { name: 'Laikipia East', wards: ['Ngobit', 'Tigithi', 'Thingithu', 'Nanyuki', 'Umande'] },
      { name: 'Laikipia North', wards: ['Mukogodo West', 'Mukogodo East', 'Segera', 'Sosian'] },
      { name: 'Laikipia West', wards: ['Ol Moran', 'Rumuruti Township', 'Githiga', 'Marmanet', 'Igwamiti', 'Salama'] }
    ]
  },
  {
    name: 'Lamu',
    constituencies: [
      { name: 'Lamu East', wards: ['Faza', 'Kiunga', 'Basuba'] },
      { name: 'Lamu West', wards: ['Shella', 'Mkomani', 'Hindi', 'Mkunumbi', 'Hongwe', 'Witu', 'Bahari'] }
    ]
  },
  {
    name: 'Machakos',
    constituencies: [
      { name: 'Kangundo', wards: ['Kangundo North', 'Kangundo Central', 'Kangundo East', 'Kangundo West'] },
      { name: 'Kathiani', wards: ['Mitaboni', 'Kathiani Central', 'Upper Kaewa/Iveti', 'Lower Kaewa/Kaani'] },
      { name: 'Machakos Town', wards: ['Kalama', 'Mua', 'Mutituni', 'Machakos Central', 'Mumbuni North', 'Muvuti/Kiima Kimwe'] },
      { name: 'Masinga', wards: ['Kivaa', 'Masinga Central', 'Ekalakala', 'Muthesya', 'Ndithini'] },
      { name: 'Matungulu', wards: ['Tala', 'Matungulu North', 'Matungulu East', 'Matungulu West', 'Kyeleni'] },
      { name: 'Mavoko', wards: ['Athi River', 'Kinanie', 'Muthwani', 'Syokimau/Mulolongo'] },
      { name: 'Mwala', wards: ['Mbiuni', 'Makutano/Mwala', 'Masii', 'Muthetheni', 'Wamunyu', 'Kibauni'] },
      { name: 'Yatta', wards: ['Katangi', 'Ikombe', 'Ndalani', 'Matuu', 'Kithimani'] }
    ]
  },
  {
    name: 'Makueni',
    constituencies: [
      { name: 'Kaiti', wards: ['Ukia', 'Kee', 'Kilungu', 'Ilima'] },
      { name: 'Kibwezi East', wards: ['Masongaleni', 'Mtito Andei', 'Thange', 'Ivingoni/Nzambani'] },
      { name: 'Kibwezi West', wards: ['Makindu', 'Nguumo', 'Kikumbulyu North', 'Kikumbulyu South', 'Nguu/Masumba', 'Emali/Mulala'] },
      { name: 'Kilome', wards: ['Kasikeu', 'Mukaa', 'Kiima Kiu/Kalanzoni'] },
      { name: 'Makueni', wards: ['Wote', 'Muvau/Kikuumini', 'Mavindini', 'Kitise/Kithuki', 'Kathonzweni', 'Nzaui/Kilili/Kalamba', 'Mbitini'] },
      { name: 'Mbooni', wards: ['Tulimani', 'Mbooni', 'Kithungo/Kitundu', 'Kisau/Kiteta', 'Waia/Kako'] }
    ]
  },
  {
    name: 'Mandera',
    constituencies: [
      { name: 'Banissa', wards: ['Banissa', 'Derkhale', 'Guba', 'Malkamari', 'Kiliwehiri'] },
      { name: 'Lafey', wards: ['Alungu Gof', 'Lafey', 'Sala', 'Waranqara', 'Fino'] },
      { name: 'Mandera East', wards: ['Neboi', 'Township', 'Khalalio', 'Libehia', 'Arabia'] },
      { name: 'Mandera North', wards: ['Ashabito', 'Guticha', 'Morothile', 'Rhamu', 'Rhamu Dimtu'] },
      { name: 'Mandera South', wards: ['Wargudud', 'Kutulo', 'Elwak South', 'Elwak North', 'Shimbir Fatuma'] },
      { name: 'Mandera West', wards: ['Dandu', 'Takaba South', 'Takaba', 'Lagsure', 'Gither', 'Takaba North'] }
    ]
  },
  {
    name: 'Marsabit',
    constituencies: [
      { name: 'Laisamis', wards: ['Loiyangalani', 'Kargi/South Horr', 'Korr/Ngurunit', 'Logo Logo', 'Laisamis'] },
      { name: 'Moyale', wards: ['Butiye', 'Sololo', 'Heilu/Manyatta', 'Golbo', 'Moyale Township', 'Uran', 'Obbu'] },
      { name: 'North Horr', wards: ['Dukana', 'Maikona', 'North Horr', 'Turbi', 'Illeret'] },
      { name: 'Saku', wards: ['Sagante/Jaldesa', 'Karare', 'Marsabit Central', 'Marsabit Township'] }
    ]
  },
  {
    name: 'Meru',
    constituencies: [
      { name: 'Buuri', wards: ['Timau', 'Kisima', 'Kiirua/Naari', 'Ruiri/Rwarera', 'Kibirichia'] },
      { name: 'Central Imenti', wards: ['Mwanganthia', 'Abothuguchi Central', 'Abothuguchi West', 'Kiagu', 'Athiru Gaiti'] },
      { name: 'Igembe Central', wards: ['Kangeta', 'Njia', 'Igembe East', 'Athiru Ruujine', 'Akithi'] },
      { name: 'Igembe North', wards: ['Antuambui', 'Ntunene', 'Antubochiu', 'Naathu', 'Amwathi'] },
      { name: 'Igembe South', wards: ['Maua', 'Kiegoi/Antubetwe Kiongo', 'Athiru Gaiti', 'Akachiu', 'Kanuni'] },
      { name: 'Imenti North', wards: ['Municipality', 'Ntima East', 'Ntima West', 'Nyaki West', 'Nyaki East'] },
      { name: 'Imenti South', wards: ['Mitunguu', 'Igoji East', 'Igoji West', 'Abogeta East', 'Abogeta West', 'Nkuene'] },
      { name: 'Tigania East', wards: ['Thangatha', 'Mikinduri', 'Kiguchwa', 'Muthara', 'Karama'] },
      { name: 'Tigania West', wards: ['Athwana', 'Akithi', 'Kianjai', 'Nkomo', 'Mbeu'] }
    ]
  },
  {
    name: 'Migori',
    constituencies: [
      { name: 'Awendo', wards: ['North Kamagambo', 'Central Kamagambo', 'West Kamagambo', 'South Kamagambo'] },
      { name: 'Kuria East', wards: ['Gokeharaka/Getambwega', 'Ntimaru East', 'Ntimaru West', 'Nyabasi East', 'Nyabasi West'] },
      { name: 'Kuria West', wards: ['Bukira East', 'Bukira Central/Ikerege', 'Isibania', 'Makerero', 'Masaba', 'Tagare', 'Nyamosense/Komosoko'] },
      { name: 'Nyatike', wards: ['Kachieng', 'Kanyasa', 'North Kadem', 'Macalder/Kanyarwanda', 'Kaler', 'Got Kachola', 'Muhuru'] },
      { name: 'Rongo', wards: ['North Kamagambo', 'Central Sakwa', 'West Sakwa', 'South Sakwa'] },
      { name: 'Suna East', wards: ['God Jope', 'Suna Central', 'Kakrao', 'Kwa'] },
      { name: 'Suna West', wards: ['Wiga', 'Wasweta II', 'Ragana-Oruba', 'Wasimbete'] },
      { name: 'Uriri', wards: ['West Kanyamkago', 'North Kanyamkago', 'Central Kanyamkago', 'South Kanyamkago', 'East Kanyamkago'] }
    ]
  },
  {
    name: 'Mombasa',
    constituencies: [
      { name: 'Changamwe', wards: ['Port Reitz', 'Kipevu', 'Airport', 'Changamwe', 'Chaani'] },
      { name: 'Jomvu', wards: ['Jomvu Kuu', 'Magongo', 'Mikindani'] },
      { name: 'Kisauni', wards: ['Mjambere', 'Junda', 'Bamburi', 'Mwakirunge', 'Mtopanga', 'Magogoni', 'Shanzu'] },
      { name: 'Likoni', wards: ['Mtongwe', 'Shika Adabu', 'Bofu', 'Likoni', 'Timbwani'] },
      { name: 'Mvita', wards: ['Mji Wa Kale/Makadara', 'Tudor', 'Tononoka', 'Shimanzi/Ganjoni', 'Majengo'] },
      { name: 'Nyali', wards: ['Frere Town', 'Ziwa la Ng\'ombe', 'Mkomani', 'Kongowea', 'Kadzandani'] }
    ]
  },
  {
    name: 'Murang\'a',
    constituencies: [
      { name: 'Gatanga', wards: ['Ithanga', 'Kakuzi/Mitubiri', 'Mugumo-ini', 'Kihumbu-ini', 'Gatanga', 'Kariara'] },
      { name: 'Kahuro', wards: ['Murarandia', 'Gaturi', 'Ruchu', 'Kamacharia', 'Wangu', 'Mugoiri'] },
      { name: 'Kandara', wards: ['Ng\'araria', 'Muruka', 'Kagundu-ini', 'Gaichanjiru', 'Ithiru', 'Ruchu'] },
      { name: 'Kangema', wards: ['Kanyenya-ini', 'Muguru', 'Rwathia', 'Irati'] },
      { name: 'Kigumo', wards: ['Kangari', 'Kigumo', 'Muthithi', 'Kinyona', 'Kirimiri'] },
      { name: 'Kiharu', wards: ['Wangu', 'Mugoiri', 'Mbiri', 'Township', 'Murarandia', 'Gaturi'] },
      { name: 'Maragwa', wards: ['Kimorori/Wempa', 'Makuyu', 'Kambiti', 'Kamahuha', 'Ichagaki', 'Nginda'] },
      { name: 'Mathioya', wards: ['Kamacharia', 'Gitugi', 'Kiru', 'Kiriani', 'Kihumbu-ini'] }
    ]
  },
  {
    name: 'Nairobi',
    constituencies: [
      { name: 'Dagoretti North', wards: ['Kilimani', 'Kawangware', 'Gatina', 'Kileleshwa', 'Kabiro'] },
      { name: 'Dagoretti South', wards: ['Mutu-ini', 'Ngando', 'Riruta', 'Uthiru/Ruthimitu', 'Waithaka'] },
      { name: 'Embakasi Central', wards: ['Kayole North', 'Kayole Central', 'Kayole South', 'Komarock', 'Matopeni/Spring Valley'] },
      { name: 'Embakasi East', wards: ['Upper Savanna', 'Lower Savanna', 'Embakasi', 'Utawala', 'Mihango'] },
      { name: 'Embakasi North', wards: ['Kariobangi North', 'Dandora Area I', 'Dandora Area II', 'Dandora Area III', 'Dandora Area IV'] },
      { name: 'Embakasi South', wards: ['Imara Daima', 'Kwa Njenga', 'Kwa Reuben', 'Pipeline', 'Kware'] },
      { name: 'Embakasi West', wards: ['Umoja I', 'Umoja II', 'Mowlem', 'Kariobangi South'] },
      { name: 'Kamukunji', wards: ['Pumwani', 'Eastleigh North', 'Eastleigh South', 'Airbase', 'California'] },
      { name: 'Kasarani', wards: ['Clay City', 'Mwiki', 'Kasarani', 'Njiru', 'Ruai'] },
      { name: 'Kibra', wards: ['Laini Saba', 'Lindi', 'Makina', 'Woodley/Kenyatta Golf Course', 'Sarangombe'] },
      { name: 'Langata', wards: ['Karen', 'Nairobi West', 'Mugumo-ini', 'South C', 'Nyayo Highrise'] },
      { name: 'Makadara', wards: ['Maringo/Hamza', 'Viwandani', 'Harambee', 'Makongeni'] },
      { name: 'Mathare', wards: ['Hospital', 'Mabatini', 'Huruma', 'Ngei', 'Mlango Kubwa', 'Kiamaiko'] },
      { name: 'Roysambu', wards: ['Githurai', 'Kahawa West', 'Zimmerman', 'Roysambu', 'Kahawa'] },
      { name: 'Ruaraka', wards: ['Babadogo', 'Utalii', 'Mathare North', 'Lucky Summer', 'Korogocho'] },
      { name: 'Starehe', wards: ['Nairobi Central', 'Ngara', 'Pangani', 'Ziwani/Kariokor', 'Landimawe', 'Nairobi South'] },
      { name: 'Westlands', wards: ['Kitisuru', 'Parklands/Highridge', 'Karura', 'Kangemi', 'Mountain View'] }
    ]
  },
  {
    name: 'Nakuru',
    constituencies: [
      { name: 'Bahati', wards: ['Bahati', 'Kiamaina', 'Lanet/Umoja', 'Kabatini', 'Dundori'] },
      { name: 'Gilgil', wards: ['Gilgil', 'Elementaita', 'Mbaruk/Eburu', 'Malewa West', 'Murindati'] },
      { name: 'Kuresoi North', wards: ['Kiptororo', 'Nyota', 'Sirikwa', 'Kamara', 'Tinet'] },
      { name: 'Kuresoi South', wards: ['Keringet', 'Kiptagich', 'Tinet', 'Amalo', 'Olenguruone'] },
      { name: 'Molo', wards: ['Mariashoni', 'Elburgon', 'Turi', 'Molo'] },
      { name: 'Naivasha', wards: ['Biashara', 'Hells Gate', 'Lake View', 'Mai Mahiu', 'Maiella', 'Olkaria', 'Naivasha East', 'Viwandani'] },
      { name: 'Nakuru Town East', wards: ['Kivumbini', 'Flamingo', 'Nakuru East', 'Menengai', 'Biashara'] },
      { name: 'Nakuru Town West', wards: ['Rhoda', 'London', 'Kaptembwo', 'Kapkures', 'Barut'] },
      { name: 'Njoro', wards: ['Mau Narok', 'Mauche', 'Kihingo', 'Nessuit', 'Lare', 'Njoro'] },
      { name: 'Rongai', wards: ['Menengai West', 'Soin', 'Visoi', 'Mosop', 'Solai'] },
      { name: 'Subukia', wards: ['Subukia', 'Waseges', 'Kabazi'] }
    ]
  },
  {
    name: 'Nandi',
    constituencies: [
      { name: 'Aldai', wards: ['Kaptumo-Kaboi', 'Koyo-Ndurio', 'Kemeloi-Maraba', 'Kobujoi', 'Terik'] },
      { name: 'Chesumei', wards: ['Chemundu/Kapng\'etuny', 'Kosirai', 'Kiptumo', 'Lelmokwo/Ngechek', 'Kabiyet'] },
      { name: 'Emgwen', wards: ['Kaptel/Kamoiywo', 'Chepkumia', 'Kapsabet', 'Kilibwoni'] },
      { name: 'Mosop', wards: ['Kipkaren', 'Kurgung/Surungai', 'Kabiemit', 'Ndalat', 'Kabisaga', 'Sangalo/Kebulonik'] },
      { name: 'Nandi Hills', wards: ['Nandi Hills', 'Chepkunyuk', 'Ollessos', 'Kapchorua'] },
      { name: 'Tinderet', wards: ['Songhor/Soba', 'Tindiret', 'Chemelil/Chemase', 'Kapsimotwo'] }
    ]
  },
  {
    name: 'Narok',
    constituencies: [
      { name: 'Emurua Dikirr', wards: ['Ilkerin', 'Mogondo', 'Kapsasian'] },
      { name: 'Kilgoris', wards: ['Kilgoris Central', 'Keyian', 'Angata Barikoi', 'Shankoe', 'Kimintet', 'Lolgorian'] },
      { name: 'Narok East', wards: ['Mosiro', 'Ildamat', 'Keekonyokie', 'Suswa'] },
      { name: 'Narok North', wards: ['Olokurto', 'Narok Town', 'Nkareta', 'Olorropil', 'Melili', 'Olpusimoru'] },
      { name: 'Narok South', wards: ['Majimoto/Naroosura', 'Ololulung\'a', 'Melelo', 'Loita', 'Sogoo', 'Sagamian'] },
      { name: 'Narok West', wards: ['Ilmotiok', 'Mara', 'Siana', 'Naikarra'] }
    ]
  },
  {
    name: 'Nyamira',
    constituencies: [
      { name: 'Borabu', wards: ['Mekenene', 'Kiabonyoru', 'Nyansiongo', 'Esise'] },
      { name: 'Kitutu Masaba', wards: ['Rigoma', 'Gachuba', 'Kemera', 'Magombo', 'Manga'] },
      { name: 'Masaba North', wards: ['Gesima', 'Kemera', 'Magombo', 'Manga', 'Rigoma', 'Gachuba'] },
      { name: 'North Mugirango', wards: ['Itibo', 'Bomwagamo', 'Bokeira', 'Magwagwa', 'Ekerenyo'] },
      { name: 'West Mugirango', wards: ['Nyamaiya', 'Bogichora', 'Bosamaro', 'Bonyamatuta', 'Township'] }
    ]
  },
  {
    name: 'Nyandarua',
    constituencies: [
      { name: 'Kinangop', wards: ['Engineer', 'Gathara', 'North Kinangop', 'Murungaru', 'Njabini/Kiburu', 'Nyakio', 'Githabai', 'Magumu'] },
      { name: 'Kipipiri', wards: ['Wanjohi', 'Kipipiri', 'Geta', 'Githioro'] },
      { name: 'Ndaragwa', wards: ['Shamata', 'Ndaragwa Central', 'Kiriita', 'Leshau/Pondo'] },
      { name: 'Ol Jorok', wards: ['Kaimbaga', 'Gathanji', 'Gatimu', 'Weru', 'Charagita'] },
      { name: 'Ol Kalou', wards: ['Kanjuiri Range', 'Mirangine', 'Karau', 'Kaimbaga', 'Rurii'] }
    ]
  },
  {
    name: 'Nyeri',
    constituencies: [
      { name: 'Kieni', wards: ['Naromoru/Kiamathaga', 'Kabaru', 'Gakawa', 'Rugi', 'Mweiga', 'Mwiyogo/Endarasha'] },
      { name: 'Mathira', wards: ['Karatina Town', 'Kirimukuyu', 'Iriaini', 'Konyu', 'Magutu', 'Ruguru'] },
      { name: 'Mukurweini', wards: ['Gikondi', 'Rugi', 'Mukurwe-ini West', 'Mukurwe-ini Central'] },
      { name: 'Nyeri Town', wards: ['Kamakwa/Mukaro', 'Rware', 'Gatitu/Muruguru', 'Ruring\'u', 'Kiganjo/Mathari'] },
      { name: 'Othaya', wards: ['Mahiga', 'Iria-ini', 'Chinga', 'Karima', 'Giakanja'] },
      { name: 'Tetu', wards: ['Dedan Kimathi', 'Wamagana', 'Aguthi-Gaaki', 'Kirimari'] }
    ]
  },
  {
    name: 'Samburu',
    constituencies: [
      { name: 'Samburu East', wards: ['Wamba East', 'Wamba West', 'Wamba North', 'Waso'] },
      { name: 'Samburu North', wards: ['El Barta', 'Nachola', 'Ndoto', 'Nyiro', 'Angata Nanyokie', 'Baawa'] },
      { name: 'Samburu West', wards: ['Lodokejek', 'Suguta Marmar', 'Maralal', 'Loosuk', 'Poro'] }
    ]
  },
  {
    name: 'Siaya',
    constituencies: [
      { name: 'Alego Usonga', wards: ['Usonga', 'West Alego', 'Central Alego', 'Siaya Township', 'North Alego', 'South East Alego'] },
      { name: 'Bondo', wards: ['West Yimbo', 'Central Sakwa', 'South Sakwa', 'Yimbo East', 'West Sakwa', 'North Sakwa'] },
      { name: 'Gem', wards: ['North Gem', 'West Gem', 'Central Gem', 'Yala Township', 'South Gem', 'East Gem'] },
      { name: 'Rarieda', wards: ['East Asembo', 'West Asembo', 'North Uyoma', 'South Uyoma', 'West Uyoma'] },
      { name: 'Ugenya', wards: ['West Ugenya', 'Ukwala', 'North Ugenya', 'East Ugenya'] },
      { name: 'Ugunja', wards: ['Sidindi', 'Sigomere', 'Ugunja'] }
    ]
  },
  {
    name: 'Taita-Taveta',
    constituencies: [
      { name: 'Mwatate', wards: ['Wundanyi', 'Werugha', 'Wumingu/Kishushe', 'Mwatate', 'Bura'] },
      { name: 'Taveta', wards: ['Chala', 'Mahoo', 'Bomani', 'Mboghoni', 'Mata'] },
      { name: 'Voi', wards: ['Mbololo', 'Sagalla', 'Kaloleni', 'Maungu', 'Ngolia', 'Kasigau', 'Marungu'] },
      { name: 'Wundanyi', wards: ['Wundanyi/Mbale', 'Werugha', 'Wumingu/Kishushe'] }
    ]
  },
  {
    name: 'Tana River',
    constituencies: [
      { name: 'Bura', wards: ['Chewele', 'Bura', 'Bangale', 'Sala', 'Madogo'] },
      { name: 'Galole', wards: ['Wayu', 'Hola', 'Kipini East', 'Kipini West'] },
      { name: 'Garsen', wards: ['Kipini East', 'Garsen South', 'Kipini West', 'Garsen Central', 'Garsen North', 'Garsen West'] }
    ]
  },
  {
    name: 'Tharaka-Nithi',
    constituencies: [
      { name: 'Chuka/Igambang\'ombe', wards: ['Mariani', 'Karingani', 'Magumoni', 'Igambang\'ombe', 'Mugwe'] },
      { name: 'Maara', wards: ['Mitheru', 'Muthambi', 'Mwimbi', 'Ganga', 'Chogoria'] },
      { name: 'Tharaka', wards: ['Gatunga', 'Mukothima', 'Nkondi', 'Chiakariga', 'Marimanti'] }
    ]
  },
  {
    name: 'Trans Nzoia',
    constituencies: [
      { name: 'Cherangany', wards: ['Sinyerere', 'Makutano', 'Kaplamai', 'Motosiet', 'Cherangany/Suwerwa', 'Chepsiro/Kiptoror', 'Sitatunga'] },
      { name: 'Endebess', wards: ['Endebess', 'Chepchoina', 'Matumbei'] },
      { name: 'Kiminini', wards: ['Kiminini', 'Waitaluk', 'Sirende', 'Hospital', 'Sikhendu', 'Nabiswa'] },
      { name: 'Kwanza', wards: ['Kapomboi', 'Kwanza', 'Keiyo', 'Bidii'] },
      { name: 'Saboti', wards: ['Kinyoro', 'Matisi', 'Tuwani', 'Saboti', 'Machewa'] }
    ]
  },
  {
    name: 'Turkana',
    constituencies: [
      { name: 'Loima', wards: ['Kotaruk/Lobei', 'Turkwel', 'Loima', 'Lokiriama/Lorengippi'] },
      { name: 'Turkana Central', wards: ['Kerio Delta', 'Kang\'atotha', 'Kalokol', 'Lodwar Township', 'Kanamkemer'] },
      { name: 'Turkana East', wards: ['Lokori/Kochodin', 'Katilu', 'Kaputir'] },
      { name: 'Turkana North', wards: ['Kaaleng/Kaikor', 'Kibish', 'Lakezone', 'Nakalale'] },
      { name: 'Turkana South', wards: ['Kalapata', 'Lobokat', 'Kaputir', 'Lokichar', 'Lolomarik'] },
      { name: 'Turkana West', wards: ['Kakuma', 'Lopur', 'Letea', 'Songot', 'Kalobeyei', 'Lokichoggio', 'Nanaam'] }
    ]
  },
  {
    name: 'Uasin Gishu',
    constituencies: [
      { name: 'Ainabkoi', wards: ['Kapsoya', 'Kaptagat', 'Ainabkoi/Olare'] },
      { name: 'Kapseret', wards: ['Simat/Kapseret', 'Kipkenyo', 'Ngeria', 'Megun', 'Langas'] },
      { name: 'Kesses', wards: ['Racecourse', 'Cheptiret/Kipchamo', 'Tulwet/Chuiyat', 'Tarakwa'] },
      { name: 'Moiben', wards: ['Tembelio', 'Sergoit', 'Karuna/Meibeki', 'Moiben', 'Kimumu'] },
      { name: 'Soy', wards: ['Moi\'s Bridge', 'Kapkures', 'Ziwa', 'Segero/Barsombe', 'Kipsomba', 'Soy', 'Kuinet/Kapsuswa'] },
      { name: 'Turbo', wards: ['Ngenyilel', 'Tapsagoi', 'Kamagut', 'Kiplombe', 'Huruma'] }
    ]
  },
  {
    name: 'Vihiga',
    constituencies: [
      { name: 'Emuhaya', wards: ['North East Bunyore', 'Central Bunyore', 'West Bunyore'] },
      { name: 'Hamisi', wards: ['Shiru', 'Gisambai', 'Shamakhokho', 'Banja', 'Muhudu', 'Tambua', 'Jepkoyai'] },
      { name: 'Luanda', wards: ['Luanda Township', 'Wemilabi', 'Mwibona', 'Luanda South', 'Emabungo'] },
      { name: 'Sabatia', wards: ['Lyaduywa/Izava', 'West Sabatia', 'Chavakali', 'North Maragoli', 'Wodanga', 'Busali'] },
      { name: 'Vihiga', wards: ['Lugaga-Wamuluma', 'South Maragoli', 'Central Maragoli', 'Mungoma'] }
    ]
  },
  {
    name: 'Wajir',
    constituencies: [
      { name: 'Eldas', wards: ['Eldas', 'Della', 'Lakoley South/Basir', 'Elnur/Tula', 'Benane'] },
      { name: 'Tarbaj', wards: ['Elben', 'Sarman', 'Tarbaj', 'Wargadud'] },
      { name: 'Wajir East', wards: ['Godoma', 'Wagberi', 'Township', 'Barwago', 'Khorof/Harar'] },
      { name: 'Wajir North', wards: ['Danaba', 'Bute', 'Korondille', 'Malkagufu', 'Gurar', 'Batalu'] },
      { name: 'Wajir South', wards: ['Benane', 'Burder', 'Dadajabula', 'Habaswein', 'Lagboghol South', 'Ibrahim Ure'] },
      { name: 'Wajir West', wards: ['Arbajahan', 'Hadado/Athibohol', 'Ademasajide', 'Ganyure/Wagalla', 'Eldas'] }
    ]
  },
  {
    name: 'West Pokot',
    constituencies: [
      { name: 'Kapenguria', wards: ['Riwo', 'Kapenguria', 'Mnagei', 'Siyoi', 'Endugh', 'Sook'] },
      { name: 'Kacheliba', wards: ['Suam', 'Kodich', 'Kasei', 'Kapchok', 'Kiwawa', 'Alale'] },
      { name: 'Pokot South', wards: ['Chepareria', 'Batei', 'Lelan', 'Tapach'] },
      { name: 'Sigor', wards: ['Weiwei', 'Masool', 'Lomut', 'Sekerr', 'Marich'] }
    ]
  }
];

// Helper functions
export function getCountyNames(): string[] {
  return KENYA_COUNTIES.map(c => c.name).sort();
}

export function getConstituencies(countyName: string): string[] {
  const county = KENYA_COUNTIES.find(c => c.name === countyName);
  return county ? county.constituencies.map(c => c.name).sort() : [];
}

export function getWards(countyName: string, constituencyName: string): string[] {
  const county = KENYA_COUNTIES.find(c => c.name === countyName);
  if (!county) return [];
  const constituency = county.constituencies.find(c => c.name === constituencyName);
  return constituency ? constituency.wards.sort() : [];
}
