import type { LocationIntelligence } from '../types';

export interface IndianStateDistrictSeed {
  state: string;
  type: 'State' | 'Union Territory';
  regionZone: 'West' | 'North' | 'South' | 'East' | 'Central' | 'Northeast' | 'Islands';
  pinPrefix: string;
  lat: number;
  lon: number;
  climateZone: string;
  rainfallApproxMm: string;
  majorCrops: string[];
  districts: Array<{
    name: string;
    talukas: string[];
    villages: string[];
    majorMandi: string;
  }>;
}

/**
 * Complete 28 Indian States + 8 Union Territories (36 regions total)
 * for India-wide farmer, buyer, market, equipment & transport discovery.
 */
export const INDIA_STATES_AND_UTS: IndianStateDistrictSeed[] = [
  {
    state: 'Maharashtra',
    type: 'State',
    regionZone: 'West',
    pinPrefix: '41',
    lat: 18.7376,
    lon: 73.6758,
    climateZone: 'Deccan Transition & Semi-Arid Plateau',
    rainfallApproxMm: '~550–1,450 mm (region-dependent)',
    majorCrops: ['Onion', 'Pomegranate', 'Soybean', 'Tomato', 'Wheat'],
    districts: [
      {
        name: 'Pune',
        talukas: ['Maval', 'Khed', 'Ambegaon', 'Baramati', 'Junnar'],
        villages: ['Talegaon Dabhade', 'Chakan', 'Manchar', 'Baramati', 'Narayangaon'],
        majorMandi: 'Pune Gultekdi / Chakan APMC',
      },
      {
        name: 'Nashik',
        talukas: ['Niphad', 'Malegaon', 'Sinnar', 'Yeola'],
        villages: ['Lasalgaon', 'Pimpalgaon Baswant', 'Satana', 'Sinnar'],
        majorMandi: 'Lasalgaon APMC',
      },
      {
        name: 'Solapur',
        talukas: ['Sangola', 'Pandharpur', 'Barshi', 'Malshiras'],
        villages: ['Sangola', 'Pandharpur', 'Barshi', 'Akluj'],
        majorMandi: 'Solapur APMC',
      },
      {
        name: 'Kolhapur',
        talukas: ['Hatkanangale', 'Karveer', 'Shirol'],
        villages: ['Ichalkaranji', 'Jaysingpur', 'Kagal'],
        majorMandi: 'Kolhapur Shahu Market Yard',
      },
      {
        name: 'Ahmednagar',
        talukas: ['Sangamner', 'Rahata', 'Shrirampur'],
        villages: ['Sangamner', 'Loni', 'Rahuri'],
        majorMandi: 'Sangamner / Rahata APMC',
      },
      {
        name: 'Nagpur',
        talukas: ['Kamptee', 'Katol', 'Kalmeshwar'],
        villages: ['Katol', 'Narkhed', 'Saoner'],
        majorMandi: 'Nagpur Kalamna APMC',
      },
    ],
  },
  {
    state: 'Madhya Pradesh',
    type: 'State',
    regionZone: 'Central',
    pinPrefix: '45',
    lat: 22.7196,
    lon: 75.8577,
    climateZone: 'Malwa & Central Alluvial Sub-Tropical',
    rainfallApproxMm: '~800–1,100 mm',
    majorCrops: ['Soybean', 'Wheat', 'Onion', 'Garlic', 'Gram'],
    districts: [
      {
        name: 'Indore',
        talukas: ['Indore', 'Mhow', 'Depalpur', 'Sanwer'],
        villages: ['Sanwer', 'Depalpur', 'Hatod'],
        majorMandi: 'Indore Devi Ahilya Bai Holkar Mandi',
      },
      {
        name: 'Ujjain',
        talukas: ['Ujjain', 'Nagda', 'Barnagar'],
        villages: ['Barnagar', 'Ghatiya', 'Tarana'],
        majorMandi: 'Ujjain Krishi Upaj Mandi',
      },
      {
        name: 'Sehore',
        talukas: ['Sehore', 'Ashta', 'Ichhawar'],
        villages: ['Ashta', 'Nasrullaganj', 'Budhni'],
        majorMandi: 'Sehore Sharbati Wheat Mandi',
      },
    ],
  },
  {
    state: 'Punjab',
    type: 'State',
    regionZone: 'North',
    pinPrefix: '14',
    lat: 30.901,
    lon: 75.8573,
    climateZone: 'Indo-Gangetic Irrigated Plain',
    rainfallApproxMm: '~550–780 mm',
    majorCrops: ['Wheat', 'Paddy', 'Maize', 'Potato'],
    districts: [
      {
        name: 'Ludhiana',
        talukas: ['Ludhiana East', 'Khanna', 'Jagraon'],
        villages: ['Khanna', 'Jagraon', 'Samrala'],
        majorMandi: 'Khanna Grain Market',
      },
      {
        name: 'Amritsar',
        talukas: ['Amritsar', 'Ajnala', 'Baba Bakala'],
        villages: ['Rayya', 'Majitha', 'Jandiala Guru'],
        majorMandi: 'Amritsar Bhagtanwala Mandi',
      },
    ],
  },
  {
    state: 'Haryana',
    type: 'State',
    regionZone: 'North',
    pinPrefix: '12',
    lat: 29.6857,
    lon: 76.9905,
    climateZone: 'Semi-Arid Gangetic Plain',
    rainfallApproxMm: '~450–680 mm',
    majorCrops: ['Wheat', 'Mustard', 'Basmati Paddy', 'Vegetables'],
    districts: [
      {
        name: 'Karnal',
        talukas: ['Karnal', 'Gharaunda', 'Assandh'],
        villages: ['Taraori', 'Nilokheri', 'Indri'],
        majorMandi: 'Karnal New Grain Market',
      },
      {
        name: 'Hisar',
        talukas: ['Hisar', 'Hansi', 'Barwala'],
        villages: ['Hansi', 'Adampur', 'Narnaund'],
        majorMandi: 'Hisar Anaj Mandi',
      },
    ],
  },
  {
    state: 'Uttar Pradesh',
    type: 'State',
    regionZone: 'North',
    pinPrefix: '22',
    lat: 26.8467,
    lon: 80.9462,
    climateZone: 'Upper & Middle Gangetic Fertile Plain',
    rainfallApproxMm: '~750–1,050 mm',
    majorCrops: ['Wheat', 'Sugarcane', 'Potato', 'Tomato', 'Paddy'],
    districts: [
      {
        name: 'Agra',
        talukas: ['Etmadpur', 'Kiraoli', 'Fatehabad'],
        villages: ['Khandauli', 'Shamshabad', 'Kheragarh'],
        majorMandi: 'Agra Sikandra Mandi',
      },
      {
        name: 'Varanasi',
        talukas: ['Pindra', 'Sadar', 'Raja Talab'],
        villages: ['Araziline', 'Chiraigaon', 'Sevapuri'],
        majorMandi: 'Varanasi Paharia Mandi',
      },
      {
        name: 'Lucknow',
        talukas: ['Malihabad', 'Mohanlalganj', 'Bakshi Ka Talab'],
        villages: ['Malihabad', 'Kakori', 'Gosainganj'],
        majorMandi: 'Lucknow Dubagga Mandi',
      },
    ],
  },
  {
    state: 'Gujarat',
    type: 'State',
    regionZone: 'West',
    pinPrefix: '36',
    lat: 22.3039,
    lon: 70.8022,
    climateZone: 'Arid to Sub-Humid Saurashtra & Gujarat Plains',
    rainfallApproxMm: '~450–950 mm',
    majorCrops: ['Onion', 'Groundnut', 'Cotton', 'Cumin', 'Pomegranate'],
    districts: [
      {
        name: 'Bhavnagar',
        talukas: ['Mahuva', 'Talaja', 'Palitana'],
        villages: ['Mahuva', 'Talaja', 'Sihor'],
        majorMandi: 'Mahuva Dehydration & Onion APMC',
      },
      {
        name: 'Rajkot',
        talukas: ['Gondal', 'Jetpur', 'Jasdan'],
        villages: ['Gondal', 'Dhoraji', 'Kotda Sangani'],
        majorMandi: 'Gondal APMC',
      },
      {
        name: 'Banaskantha',
        talukas: ['Deesa', 'Palanpur', 'Tharad'],
        villages: ['Deesa', 'Lakhni', 'Dhanera'],
        majorMandi: 'Deesa APMC',
      },
    ],
  },
  {
    state: 'Rajasthan',
    type: 'State',
    regionZone: 'North',
    pinPrefix: '30',
    lat: 26.9124,
    lon: 75.7873,
    climateZone: 'Arid & Semi-Arid Western Plains',
    rainfallApproxMm: '~250–650 mm',
    majorCrops: ['Mustard', 'Wheat', 'Cumin', 'Onion', 'Pomegranate'],
    districts: [
      {
        name: 'Jaipur',
        talukas: ['Chomu', 'Shahpura', 'Bassi'],
        villages: ['Chomu', 'Bassi', 'Kotputli'],
        majorMandi: 'Jaipur Muhana Terminal Market',
      },
      {
        name: 'Jodhpur',
        talukas: ['Osian', 'Bilara', 'Phalodi'],
        villages: ['Mathania', 'Tinwari', 'Bilara'],
        majorMandi: 'Jodhpur Jeera & Krishi Mandi',
      },
    ],
  },
  {
    state: 'Karnataka',
    type: 'State',
    regionZone: 'South',
    pinPrefix: '56',
    lat: 15.3647,
    lon: 75.124,
    climateZone: 'Southern Deccan & Malnad Plateau',
    rainfallApproxMm: '~600–1,400 mm',
    majorCrops: ['Tomato', 'Onion', 'Pomegranate', 'Maize', 'Ragi'],
    districts: [
      {
        name: 'Kolar',
        talukas: ['Kolar', 'Malur', 'Bangarapet'],
        villages: ['Vemagal', 'Srinivaspur', 'Mulbagal'],
        majorMandi: 'Kolar Tomato APMC',
      },
      {
        name: 'Hubballi-Dharwad',
        talukas: ['Hubballi', 'Kundgol', 'Navalgund'],
        villages: ['Annigeri', 'Kalghatgi', 'Kundgol'],
        majorMandi: 'Hubballi Amargol APMC',
      },
      {
        name: 'Bengaluru Rural',
        talukas: ['Devanahalli', 'Doddaballapura', 'Hosakote'],
        villages: ['Vijayapura', 'Nelmangala', 'Doddaballapura'],
        majorMandi: 'Yeshwanthpur APMC Bengaluru',
      },
    ],
  },
  {
    state: 'Tamil Nadu',
    type: 'State',
    regionZone: 'South',
    pinPrefix: '62',
    lat: 11.0168,
    lon: 76.9558,
    climateZone: 'Tropical Monsoon & Cauvery Delta',
    rainfallApproxMm: '~750–1,100 mm',
    majorCrops: ['Onion (Shallot)', 'Tomato', 'Turmeric', 'Coconut', 'Paddy'],
    districts: [
      {
        name: 'Coimbatore',
        talukas: ['Pollachi', 'Mettupalayam', 'Sulur'],
        villages: ['Kinathukadavu', 'Annur', 'Pollachi'],
        majorMandi: 'Coimbatore / Pollachi Uzhavar Sandhai',
      },
      {
        name: 'Dindigul',
        talukas: ['Oddanchatram', 'Nilakottai', 'Palani'],
        villages: ['Oddanchatram', 'Vedasandur', 'Batlagundu'],
        majorMandi: 'Oddanchatram Vegetable Market',
      },
    ],
  },
  {
    state: 'Andhra Pradesh',
    type: 'State',
    regionZone: 'South',
    pinPrefix: '51',
    lat: 16.3067,
    lon: 80.4365,
    climateZone: 'Coastal & Rayalaseema Tropical',
    rainfallApproxMm: '~650–1,050 mm',
    majorCrops: ['Chilli', 'Tomato', 'Pomegranate', 'Paddy', 'Turmeric'],
    districts: [
      {
        name: 'Guntur',
        talukas: ['Guntur', 'Tenali', 'Mangalagiri'],
        villages: ['Prathipadu', 'Tadikonda', 'Pedakakani'],
        majorMandi: 'Guntur Mirchi Yard',
      },
      {
        name: 'Anantapur',
        talukas: ['Tadipatri', 'Dharmavaram', 'Kalyandurg'],
        villages: ['Tadipatri', 'Penukonda', 'Bukkarayasamudram'],
        majorMandi: 'Anantapur Horticulture Hub',
      },
    ],
  },
  {
    state: 'Telangana',
    type: 'State',
    regionZone: 'South',
    pinPrefix: '50',
    lat: 17.385,
    lon: 78.4867,
    climateZone: 'Semi-Arid Telangana Plateau',
    rainfallApproxMm: '~750–980 mm',
    majorCrops: ['Cotton', 'Turmeric', 'Tomato', 'Soybean', 'Paddy'],
    districts: [
      {
        name: 'Nizamabad',
        talukas: ['Armoor', 'Bodhan', 'Kamareddy'],
        villages: ['Armoor', 'Balkonda', 'Mortad'],
        majorMandi: 'Nizamabad Turmeric & Grain Mandi',
      },
      {
        name: 'Rangareddy',
        talukas: ['Chevella', 'Ibrahimpatnam', 'Shadnagar'],
        villages: ['Chevella', 'Moinabad', 'Shadnagar'],
        majorMandi: 'Bowenpally / Gudimalkapur Market',
      },
    ],
  },
  {
    state: 'Kerala',
    type: 'State',
    regionZone: 'South',
    pinPrefix: '68',
    lat: 10.8505,
    lon: 76.2711,
    climateZone: 'Humid Tropical Coastal & Western Ghats',
    rainfallApproxMm: '~2,200–3,000 mm',
    majorCrops: ['Black Pepper', 'Banana', 'Coconut', 'Cardamom', 'Vegetables'],
    districts: [
      {
        name: 'Wayanad',
        talukas: ['Sulthan Bathery', 'Mananthavady', 'Vythiri'],
        villages: ['Kalpetta', 'Pulpally', 'Poothadi'],
        majorMandi: 'Sulthan Bathery Spice Hub',
      },
    ],
  },
  {
    state: 'West Bengal',
    type: 'State',
    regionZone: 'East',
    pinPrefix: '71',
    lat: 23.2324,
    lon: 87.8615,
    climateZone: 'Lower Gangetic Humid Alluvial',
    rainfallApproxMm: '~1,400–1,800 mm',
    majorCrops: ['Potato', 'Paddy', 'Vegetables', 'Jute', 'Mustard'],
    districts: [
      {
        name: 'Hooghly',
        talukas: ['Singur', 'Tarakeswar', 'Arambagh'],
        villages: ['Tarakeswar', 'Haripal', 'Dhaniakhali'],
        majorMandi: 'Sheoraphuli / Tarakeswar Mandi',
      },
      {
        name: 'Purba Bardhaman',
        talukas: ['Kalna', 'Katwa', 'Memari'],
        villages: ['Memari', 'Guskara', 'Bhatar'],
        majorMandi: 'Bardhaman Regulated Market',
      },
    ],
  },
  {
    state: 'Bihar',
    type: 'State',
    regionZone: 'East',
    pinPrefix: '80',
    lat: 25.5941,
    lon: 85.1376,
    climateZone: 'Middle Gangetic Sub-Humid Plain',
    rainfallApproxMm: '~1,050–1,350 mm',
    majorCrops: ['Maize', 'Wheat', 'Paddy', 'Makhana', 'Litchi', 'Onion'],
    districts: [
      {
        name: 'Patna',
        talukas: ['Bihta', 'Barh', 'Masaurhi'],
        villages: ['Maner', 'Fatuha', 'Bakhtiyarpur'],
        majorMandi: 'Patna Bazar Samiti Musallahpur',
      },
      {
        name: 'Muzaffarpur',
        talukas: ['Kanti', 'Motipur', 'Musahari'],
        villages: ['Bochaha', 'Kurhani', 'Sakra'],
        majorMandi: 'Muzaffarpur Bazar Samiti',
      },
    ],
  },
  {
    state: 'Odisha',
    type: 'State',
    regionZone: 'East',
    pinPrefix: '75',
    lat: 20.2961,
    lon: 85.8245,
    climateZone: 'East Coastal & Mahanadi Delta',
    rainfallApproxMm: '~1,350–1,600 mm',
    majorCrops: ['Paddy', 'Vegetables', 'Pulses', 'Turmeric'],
    districts: [
      {
        name: 'Cuttack',
        talukas: ['Banki', 'Athagarh', 'Salipur'],
        villages: ['Niali', 'Tangi', 'Kishorenagar'],
        majorMandi: 'Cuttack Chhatra Bazar RMC',
      },
    ],
  },
  {
    state: 'Jharkhand',
    type: 'State',
    regionZone: 'East',
    pinPrefix: '83',
    lat: 23.3441,
    lon: 85.3096,
    climateZone: 'Chotanagpur Sub-Humid Plateau',
    rainfallApproxMm: '~1,200–1,400 mm',
    majorCrops: ['Tomato', 'Peas', 'Paddy', 'Vegetables'],
    districts: [
      {
        name: 'Ranchi',
        talukas: ['Kanke', 'Ormanjhi', 'Bero'],
        villages: ['Bero', 'Mandar', 'Ratu'],
        majorMandi: 'Ranchi Pandra Krishi Bazar',
      },
    ],
  },
  {
    state: 'Chhattisgarh',
    type: 'State',
    regionZone: 'Central',
    pinPrefix: '49',
    lat: 21.2514,
    lon: 81.6296,
    climateZone: 'Chhattisgarh Plains Tropical Sub-Humid',
    rainfallApproxMm: '~1,150–1,350 mm',
    majorCrops: ['Paddy', 'Tomato', 'Soybean', 'Pulses'],
    districts: [
      {
        name: 'Raipur',
        talukas: ['Abhanpur', 'Arang', 'Tilda'],
        villages: ['Abhanpur', 'Kharora', 'Arang'],
        majorMandi: 'Raipur Krishi Upaj Mandi',
      },
    ],
  },
  {
    state: 'Assam',
    type: 'State',
    regionZone: 'Northeast',
    pinPrefix: '78',
    lat: 26.1445,
    lon: 91.7362,
    climateZone: 'Brahmaputra Valley High Rainfall',
    rainfallApproxMm: '~1,800–2,600 mm',
    majorCrops: ['Paddy', 'Ginger', 'Mustard', 'Vegetables'],
    districts: [
      {
        name: 'Kamrup',
        talukas: ['Rangiya', 'Chhaygaon', 'Hajo'],
        villages: ['Boko', 'Mirza', 'Rangiya'],
        majorMandi: 'Guwahati Pamohi Market',
      },
    ],
  },
  {
    state: 'Himachal Pradesh',
    type: 'State',
    regionZone: 'North',
    pinPrefix: '17',
    lat: 31.1048,
    lon: 77.1734,
    climateZone: 'Temperate Himalayan Hill Zone',
    rainfallApproxMm: '~1,100–1,500 mm',
    majorCrops: ['Apple', 'Off-Season Tomato', 'Peas', 'Potato'],
    districts: [
      {
        name: 'Solan',
        talukas: ['Solan', 'Kandaghat', 'Arki'],
        villages: ['Kandaghat', 'Saproon', 'Kunihar'],
        majorMandi: 'Solan Terminal Vegetable Market',
      },
    ],
  },
  {
    state: 'Uttarakhand',
    type: 'State',
    regionZone: 'North',
    pinPrefix: '24',
    lat: 29.2183,
    lon: 79.513,
    climateZone: 'Terai Foothills & Mid-Himalayan',
    rainfallApproxMm: '~1,300–1,800 mm',
    majorCrops: ['Wheat', 'Basmati Paddy', 'Soybean', 'Vegetables'],
    districts: [
      {
        name: 'Udham Singh Nagar',
        talukas: ['Rudrapur', 'Kashipur', 'Kichha'],
        villages: ['Pantnagar', 'Bazpur', 'Sitarganj'],
        majorMandi: 'Rudrapur / Haldwani APMC',
      },
    ],
  },
  {
    state: 'Goa',
    type: 'State',
    regionZone: 'West',
    pinPrefix: '40',
    lat: 15.2993,
    lon: 74.124,
    climateZone: 'Konkan Coastal Humid Tropical',
    rainfallApproxMm: '~2,600–3,200 mm',
    majorCrops: ['Cashew', 'Coconut', 'Paddy', 'Vegetables'],
    districts: [
      {
        name: 'North Goa',
        talukas: ['Bardez', 'Bicholim', 'Ponda'],
        villages: ['Mapusa', 'Sanquelim', 'Ponda'],
        majorMandi: 'Mapusa / Margao Agricultural Yard',
      },
    ],
  },
  {
    state: 'Arunachal Pradesh',
    type: 'State',
    regionZone: 'Northeast',
    pinPrefix: '79',
    lat: 27.0844,
    lon: 93.6053,
    climateZone: 'Eastern Himalayan Sub-Alpine & Humid Valley',
    rainfallApproxMm: '~2,200–3,200 mm',
    majorCrops: ['Orange', 'Kiwi', 'Large Cardamom', 'Ginger'],
    districts: [{ name: 'Papum Pare', talukas: ['Doimukh', 'Sagalee'], villages: ['Yupia', 'Doimukh'], majorMandi: 'Naharlagun Agri Hub' }],
  },
  {
    state: 'Manipur',
    type: 'State',
    regionZone: 'Northeast',
    pinPrefix: '79',
    lat: 24.817,
    lon: 93.9368,
    climateZone: 'Sub-Tropical Intermontane Valley',
    rainfallApproxMm: '~1,400–1,800 mm',
    majorCrops: ['Black Rice (Chak-Hao)', 'Ginger', 'Vegetables'],
    districts: [{ name: 'Imphal West', talukas: ['Lamphelpat', 'Patsoi'], villages: ['Langol', 'Lamsang'], majorMandi: 'Imphal Khwairamband Market' }],
  },
  {
    state: 'Meghalaya',
    type: 'State',
    regionZone: 'Northeast',
    pinPrefix: '79',
    lat: 25.5788,
    lon: 91.8933,
    climateZone: 'Highland Sub-Tropical High Rainfall',
    rainfallApproxMm: '~2,400+ mm',
    majorCrops: ['Lakadong Turmeric', 'Ginger', 'Potato'],
    districts: [{ name: 'East Khasi Hills', talukas: ['Mylliem', 'Mawphlang'], villages: ['Smit', 'Upper Shillong'], majorMandi: 'Shillong Iewduh Agri Market' }],
  },
  {
    state: 'Mizoram',
    type: 'State',
    regionZone: 'Northeast',
    pinPrefix: '79',
    lat: 23.7271,
    lon: 92.7176,
    climateZone: 'Humid Sub-Tropical Hills',
    rainfallApproxMm: '~2,100–2,600 mm',
    majorCrops: ['Ginger', 'Turmeric', 'Bird-eye Chilli'],
    districts: [{ name: 'Aizawl', talukas: ['Tlangnuam', 'Aibawk'], villages: ['Sihphir', 'Durtlang'], majorMandi: 'Aizawl New Market' }],
  },
  {
    state: 'Nagaland',
    type: 'State',
    regionZone: 'Northeast',
    pinPrefix: '79',
    lat: 25.6751,
    lon: 94.1086,
    climateZone: 'Eastern Hill Temperate-Humid',
    rainfallApproxMm: '~1,800–2,300 mm',
    majorCrops: ['Naga King Chilli', 'Pineapple', 'Ginger'],
    districts: [{ name: 'Dimapur', talukas: ['Medziphema', 'Chumoukedima'], villages: ['Medziphema', 'Sovima'], majorMandi: 'Dimapur Agri Collection Yard' }],
  },
  {
    state: 'Sikkim',
    type: 'State',
    regionZone: 'Northeast',
    pinPrefix: '73',
    lat: 27.3389,
    lon: 88.6065,
    climateZone: 'Organic Himalayan Terrace Agro-Zone',
    rainfallApproxMm: '~2,200–3,000 mm',
    majorCrops: ['Large Cardamom', 'Organic Ginger', 'Buckwheat'],
    districts: [{ name: 'Gangtok', talukas: ['Gangtok', 'Pakyong'], villages: ['Rhenock', 'Tadong'], majorMandi: 'Gangtok Lal Bazar Organic Hub' }],
  },
  {
    state: 'Tripura',
    type: 'State',
    regionZone: 'Northeast',
    pinPrefix: '79',
    lat: 23.8315,
    lon: 91.2868,
    climateZone: 'Humid Sub-Tropical Plains',
    rainfallApproxMm: '~1,900–2,400 mm',
    majorCrops: ['Pineapple (Queen)', 'Paddy', 'Rubber', 'Vegetables'],
    districts: [{ name: 'West Tripura', talukas: ['Mohanpur', 'Jirania'], villages: ['Mohanpur', 'Hezamara'], majorMandi: 'Agartala Battala Mandi' }],
  },
  // 8 Union Territories
  {
    state: 'Delhi (NCT)',
    type: 'Union Territory',
    regionZone: 'North',
    pinPrefix: '11',
    lat: 28.7041,
    lon: 77.1025,
    climateZone: 'Semi-Arid National Terminal Hub',
    rainfallApproxMm: '~650–780 mm',
    majorCrops: ['Vegetables', 'Wheat', 'Flowers (Peri-Urban)'],
    districts: [{ name: 'North Delhi', talukas: ['Alipur', 'Narela'], villages: ['Alipur', 'Bakhtawarpur'], majorMandi: 'Azadpur National Mandi Delhi' }],
  },
  {
    state: 'Jammu and Kashmir',
    type: 'Union Territory',
    regionZone: 'North',
    pinPrefix: '19',
    lat: 34.0837,
    lon: 74.7973,
    climateZone: 'Temperate Kashmir Valley & Sub-Tropical Jammu',
    rainfallApproxMm: '~700–1,200 mm',
    majorCrops: ['Apple', 'Saffron', 'Walnut', 'Basmati'],
    districts: [{ name: 'Pulwama', talukas: ['Pampore', 'Tral', 'Shopian Corridor'], villages: ['Pampore', 'Lethpora'], majorMandi: 'Sopore / Parimpora Fruit Mandi' }],
  },
  {
    state: 'Ladakh',
    type: 'Union Territory',
    regionZone: 'North',
    pinPrefix: '19',
    lat: 34.1526,
    lon: 77.5771,
    climateZone: 'High-Altitude Cold Arid Zone',
    rainfallApproxMm: '~100–150 mm (Glacial melt irrigation)',
    majorCrops: ['Apricot', 'Barley', 'Sea Buckthorn', 'Greenhouse Vegetables'],
    districts: [{ name: 'Leh', talukas: ['Leh', 'Khaltse'], villages: ['Choglamsar', 'Saspol'], majorMandi: 'Leh Cooperative Farm Market' }],
  },
  {
    state: 'Chandigarh',
    type: 'Union Territory',
    regionZone: 'North',
    pinPrefix: '16',
    lat: 30.7333,
    lon: 76.7794,
    climateZone: 'Shivalik Foothill Sub-Tropical',
    rainfallApproxMm: '~950–1,100 mm',
    majorCrops: ['Tomato', 'Onion', 'Wheat (Trading Hub)'],
    districts: [{ name: 'Chandigarh', talukas: ['Sector 26 Grain Market'], villages: ['Manimajra', 'Dhanas'], majorMandi: 'Chandigarh Sector 26 APMC' }],
  },
  {
    state: 'Puducherry',
    type: 'Union Territory',
    regionZone: 'South',
    pinPrefix: '60',
    lat: 11.9416,
    lon: 79.8083,
    climateZone: 'Coromandel Coastal Tropical',
    rainfallApproxMm: '~1,150–1,350 mm',
    majorCrops: ['Paddy', 'Groundnut', 'Vegetables'],
    districts: [{ name: 'Puducherry', talukas: ['Villianur', 'Bahour'], villages: ['Villianur', 'Bahour'], majorMandi: 'Puducherry Regulated Market' }],
  },
  {
    state: 'Dadra and Nagar Haveli and Daman and Diu',
    type: 'Union Territory',
    regionZone: 'West',
    pinPrefix: '39',
    lat: 20.2737,
    lon: 73.0169,
    climateZone: 'Western Coastal Humid',
    rainfallApproxMm: '~1,800–2,200 mm',
    majorCrops: ['Paddy', 'Ragi', 'Mango', 'Vegetables'],
    districts: [{ name: 'Dadra & Nagar Haveli', talukas: ['Silvassa', 'Khanvel'], villages: ['Naroli', 'Khanvel'], majorMandi: 'Silvassa Co-op Produce Yard' }],
  },
  {
    state: 'Andaman and Nicobar Islands',
    type: 'Union Territory',
    regionZone: 'Islands',
    pinPrefix: '74',
    lat: 11.6234,
    lon: 92.7265,
    climateZone: 'Equatorial Maritime Island Zone',
    rainfallApproxMm: '~2,900–3,200 mm',
    majorCrops: ['Coconut', 'Arecanut', 'Spices', 'Paddy'],
    districts: [{ name: 'South Andaman', talukas: ['Port Blair', 'Ferrargunj'], villages: ['Garacharma', 'Wimberlygunj'], majorMandi: 'Junglighat / Port Blair Agri Yard' }],
  },
  {
    state: 'Lakshadweep',
    type: 'Union Territory',
    regionZone: 'Islands',
    pinPrefix: '68',
    lat: 10.5667,
    lon: 72.6417,
    climateZone: 'Coral Island Maritime Tropical',
    rainfallApproxMm: '~1,600 mm',
    majorCrops: ['Organic Coconut', 'Kitchen Vegetables'],
    districts: [{ name: 'Kavaratti', talukas: ['Kavaratti Island'], villages: ['Kavaratti', 'Agatti'], majorMandi: 'Kavaratti Coconut Co-op Hub' }],
  },
];

export function getAllIndiaStates(): IndianStateDistrictSeed[] {
  return INDIA_STATES_AND_UTS;
}

export function getDistrictsForState(stateName: string): string[] {
  const found = INDIA_STATES_AND_UTS.find((s) => s.state.toLowerCase() === stateName.trim().toLowerCase());
  return found ? found.districts.map((d) => d.name) : [];
}

export function getDistrictMeta(
  stateName: string,
  districtName: string
): IndianStateDistrictSeed['districts'][number] | null {
  const s = INDIA_STATES_AND_UTS.find((x) => x.state.toLowerCase() === stateName.trim().toLowerCase());
  if (!s) return null;
  return (
    s.districts.find((y) => y.name.toLowerCase() === districtName.trim().toLowerCase()) ||
    s.districts[0] ||
    null
  );
}

export function getTalukasForStateDistrict(stateName: string, districtName: string): string[] {
  const s = INDIA_STATES_AND_UTS.find((x) => x.state.toLowerCase() === stateName.trim().toLowerCase());
  const d = s?.districts.find((y) => y.name.toLowerCase() === districtName.trim().toLowerCase());
  return d ? d.talukas : [];
}

export function getVillagesForSelection(stateName: string, districtName: string): string[] {
  const s = INDIA_STATES_AND_UTS.find((x) => x.state.toLowerCase() === stateName.trim().toLowerCase());
  const d = s?.districts.find((y) => y.name.toLowerCase() === districtName.trim().toLowerCase());
  return d ? d.villages : [];
}

export function buildNationalLocationFallback(
  stateName: string,
  districtName?: string,
  talukaName?: string,
  villageName?: string
): LocationIntelligence | null {
  const seed = INDIA_STATES_AND_UTS.find(
    (s) => s.state.toLowerCase() === stateName.trim().toLowerCase()
  );
  if (!seed) return null;
  const distSeed =
    seed.districts.find((d) => d.name.toLowerCase() === (districtName || '').trim().toLowerCase()) ||
    seed.districts[0];

  return {
    state: seed.state,
    district: districtName || distSeed.name,
    taluka: talukaName || distSeed.talukas[0] || distSeed.name,
    village: villageName || distSeed.villages[0] || distSeed.name,
    lat: seed.lat,
    lon: seed.lon,
    approxAnnualRainfallMm: `${seed.rainfallApproxMm} (${seed.regionZone} India)`,
    historicalRainfallPattern: `State agro-climatic pattern for ${seed.state}; confirm seasonal sowing window with local KVK / IMD bulletin.`,
    localClimateZone: seed.climateZone,
    typicalTempRangeC: 'Regional seasonal norm (verify live 7-day forecast above)',
    nearbyWaterResources: ['State canal / minor irrigation network', 'Borewell / Farm pond (confirm on field)'],
    regionalSoilPattern: `Typical soils supporting ${seed.majorCrops.slice(0, 3).join(', ')} (approximate; upload Soil Health Card for exact NPK).`,
    nearbyMarkets: [distSeed.majorMandi, `${distSeed.name} District Regulated APMC / e-NAM Yard`],
    nearbyFertilizerStores: [`${distSeed.name} Co-op Krishi Kendra (Demo Directory)`, `${seed.state} FPO Input Hub (Demo)`],
    nearbyEquipmentProviders: [`${distSeed.name} SMAM Custom Hiring Center (Demo)`],
    availableTransportServices: ['Pickup & Mini Truck (Local)', 'Inter-State APMC Cargo Corridor'],
    disclaimer:
      'Approximate state/district agro-climatic profile for India-wide planning. GPS or region choice never implies land ownership or assured water.',
  };
}
