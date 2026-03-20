// Comprehensive country data for educational flight experience

export interface CountryInfo {
  name: string;
  flag: string; // emoji
  history: string;
  funFact: string;
  attractions: string[];
  accommodation: string[];
  nature: string[];
  shortDescription: string;
  flyoverFacts: string[];
  region: string;
}

export const COUNTRY_DATA: Record<string, CountryInfo> = {
  "South Africa": {
    name: "South Africa",
    flag: "🇿🇦",
    history: "One of the oldest inhabited regions on Earth, South Africa became a democracy in 1994 when Nelson Mandela was elected as the first Black president.",
    funFact: "South Africa has three capital cities — Pretoria, Cape Town, and Bloemfontein!",
    attractions: ["Table Mountain", "Kruger National Park", "Robben Island", "Cape of Good Hope"],
    accommodation: ["Luxury safari lodges in Sabi Sands", "Cape Town waterfront hotels", "Garden Route boutique stays"],
    nature: ["Kruger National Park — Big Five safaris", "Blyde River Canyon", "Tsitsikamma Forest", "Drakensberg Mountains"],
    shortDescription: "Experience the Rainbow Nation — where stunning landscapes meet vibrant cultures and incredible wildlife.",
    flyoverFacts: [
      "You're flying over the Drakensberg Mountains — the highest range in southern Africa!",
      "Below is the Karoo desert, a vast semi-arid region full of fossils.",
      "The coastline below is where the Atlantic and Indian oceans meet!",
    ],
    region: "Southern Africa",
  },
  "Egypt": {
    name: "Egypt",
    flag: "🇪🇬",
    history: "Home to one of the world's oldest civilizations, ancient Egypt gave us pyramids, hieroglyphics, and pharaohs over 5,000 years ago.",
    funFact: "The Great Pyramid of Giza was the tallest structure in the world for over 3,800 years!",
    attractions: ["Pyramids of Giza", "Valley of the Kings", "Luxor Temple", "The Egyptian Museum"],
    accommodation: ["Nile River cruise ships", "Luxury resorts in Sharm El Sheikh", "Historic hotels in Cairo"],
    nature: ["Nile River — longest river in the world", "Sahara Desert", "Red Sea coral reefs", "White Desert"],
    shortDescription: "Walk in the footsteps of pharaohs and explore ancient wonders along the mighty Nile River.",
    flyoverFacts: [
      "Below is the Sahara Desert — the largest hot desert on Earth!",
      "You can see the Nile River snaking through the desert like a green ribbon.",
      "Crossing over the Red Sea, famous for its stunning coral reefs.",
    ],
    region: "North Africa",
  },
  "France": {
    name: "France",
    flag: "🇫🇷",
    history: "France has shaped art, cuisine, and democracy for centuries. The French Revolution of 1789 changed the course of world history.",
    funFact: "The Eiffel Tower was meant to be temporary and was almost torn down in 1909!",
    attractions: ["Eiffel Tower", "Louvre Museum", "Palace of Versailles", "Mont Saint-Michel"],
    accommodation: ["Parisian boutique hotels", "Château stays in the Loire Valley", "French Riviera resorts"],
    nature: ["French Alps — Mont Blanc", "Lavender fields of Provence", "Calanques National Park", "Camargue wetlands"],
    shortDescription: "Discover the land of art, romance, and the finest cuisine in the world.",
    flyoverFacts: [
      "Below are the beautiful lavender fields of Provence!",
      "You're flying over the French Alps — some peaks reach over 4,000 metres!",
      "The patchwork of vineyards below produces the world's most famous wines.",
    ],
    region: "Western Europe",
  },
  "Japan": {
    name: "Japan",
    flag: "🇯🇵",
    history: "Japan blends ancient samurai traditions with cutting-edge technology. Its culture of respect and innovation spans over 2,000 years.",
    funFact: "Japan's bullet trains are so punctual that the average delay is just 18 seconds per year!",
    attractions: ["Mount Fuji", "Fushimi Inari Shrine", "Tokyo Tower", "Hiroshima Peace Memorial"],
    accommodation: ["Traditional ryokans with hot springs", "Capsule hotels in Tokyo", "Zen temple stays in Kyoto"],
    nature: ["Mount Fuji — iconic volcanic peak", "Yakushima ancient cedar forests", "Okinawa coral reefs", "Snow monkeys of Nagano"],
    shortDescription: "Where ancient temples stand beside neon-lit skyscrapers — a land of contrasts and wonder.",
    flyoverFacts: [
      "Below are the Japanese Alps, covered in pristine snow in winter!",
      "You're flying over thousands of tiny islands — Japan has over 6,800!",
      "Those green patches below are rice paddies, cultivated for thousands of years.",
    ],
    region: "East Asia",
  },
  "Brazil": {
    name: "Brazil",
    flag: "🇧🇷",
    history: "Brazil is the largest country in South America, known for its Amazon Rainforest, vibrant Carnival, and football passion.",
    funFact: "The Amazon Rainforest produces about 20% of the world's oxygen — it's called the lungs of the Earth!",
    attractions: ["Christ the Redeemer", "Iguazu Falls", "Copacabana Beach", "Amazon River tours"],
    accommodation: ["Beachfront resorts in Rio", "Amazon jungle lodges", "Colonial pousadas in Salvador"],
    nature: ["Amazon Rainforest", "Iguazu Falls — one of the widest waterfalls", "Pantanal wetlands — wildlife paradise", "Fernando de Noronha marine reserve"],
    shortDescription: "Feel the rhythm of samba, explore the mighty Amazon, and witness breathtaking natural wonders.",
    flyoverFacts: [
      "Below is the Amazon Rainforest — it's so vast it covers 9 countries!",
      "You're flying over the Pantanal, the world's largest tropical wetland.",
      "The winding river below is the Amazon — it carries more water than any other river on Earth!",
    ],
    region: "South America",
  },
  "India": {
    name: "India",
    flag: "🇮🇳",
    history: "India is the birthplace of major religions, the number zero, and one of the world's oldest continuing civilizations spanning 5,000 years.",
    funFact: "India invented the number zero, which changed mathematics forever!",
    attractions: ["Taj Mahal", "Jaipur's Pink City", "Kerala backwaters", "Varanasi ghats"],
    accommodation: ["Royal palace hotels in Rajasthan", "Kerala houseboats", "Himalayan mountain retreats"],
    nature: ["Himalayan peaks — the highest in the world", "Ranthambore tiger reserve", "Kerala backwaters", "Thar Desert"],
    shortDescription: "A land of incredible diversity — from snow-capped Himalayas to tropical beaches and ancient temples.",
    flyoverFacts: [
      "Below are the Himalayas — home to Mount Everest, the world's tallest peak!",
      "You're flying over the Thar Desert, also called the Great Indian Desert.",
      "Those green patches below are tea plantations, producing some of the world's finest teas.",
    ],
    region: "South Asia",
  },
  "Australia": {
    name: "Australia",
    flag: "🇦🇺",
    history: "Australia is both a country and a continent. Indigenous Australians have the oldest continuing culture on Earth — over 65,000 years!",
    funFact: "Australia has more than 10,000 beaches. You could visit a new one every day for 27 years!",
    attractions: ["Sydney Opera House", "Great Barrier Reef", "Uluru (Ayers Rock)", "Great Ocean Road"],
    accommodation: ["Luxury eco-lodges near the reef", "Outback camping under the stars", "Sydney harbour-view hotels"],
    nature: ["Great Barrier Reef — visible from space", "Blue Mountains", "Daintree Rainforest — oldest in the world", "Kangaroo Island wildlife sanctuary"],
    shortDescription: "Explore the land Down Under — ancient landscapes, unique wildlife, and the world's largest coral reef.",
    flyoverFacts: [
      "Below is the vast Australian Outback — one of the most remote places on Earth!",
      "You're flying over the Great Barrier Reef — it stretches over 2,300 kilometres!",
      "That massive red rock below is Uluru, sacred to Indigenous Australians for thousands of years.",
    ],
    region: "Oceania",
  },
  "Canada": {
    name: "Canada",
    flag: "🇨🇦",
    history: "Canada is the second-largest country in the world, known for its vast wilderness, multiculturalism, and friendly people.",
    funFact: "Canada has more lakes than all other countries combined — over 3 million lakes!",
    attractions: ["Niagara Falls", "Banff National Park", "CN Tower", "Old Montreal"],
    accommodation: ["Mountain lodges in the Rockies", "Ice hotels in Quebec", "Lakeside cabins in Ontario"],
    nature: ["Rocky Mountains", "Niagara Falls", "Northern Lights in Yukon", "Bay of Fundy — highest tides in the world"],
    shortDescription: "From the Rocky Mountains to the Northern Lights — Canada is a land of breathtaking natural beauty.",
    flyoverFacts: [
      "Below are the Canadian Rockies — some of the most dramatic mountain scenery on Earth!",
      "You're flying over the boreal forest, which covers nearly 60% of Canada.",
      "Those shimmering surfaces below are some of Canada's 3 million lakes!",
    ],
    region: "North America",
  },
  "Kenya": {
    name: "Kenya",
    flag: "🇰🇪",
    history: "Kenya is the cradle of humanity — some of the oldest human fossils ever found were discovered here, dating back millions of years.",
    funFact: "The Great Wildebeest Migration involves over 1.5 million animals crossing Kenya's Maasai Mara every year!",
    attractions: ["Maasai Mara Reserve", "Mount Kenya", "Lamu Old Town", "Lake Nakuru"],
    accommodation: ["Luxury safari lodges in the Mara", "Treehouse hotels in Laikipia", "Beach resorts in Diani"],
    nature: ["Maasai Mara — Great Migration", "Mount Kenya — Africa's second-highest peak", "Lake Nakuru — millions of flamingos", "Amboseli with views of Kilimanjaro"],
    shortDescription: "Experience the magic of safari — witness the Great Migration and explore the birthplace of humanity.",
    flyoverFacts: [
      "Below is the Great Rift Valley — a geological wonder stretching across Africa!",
      "You're flying over the Maasai Mara, where millions of animals roam free.",
      "That snow-capped peak below is Mount Kenya, at 5,199 metres!",
    ],
    region: "East Africa",
  },
  "Germany": {
    name: "Germany",
    flag: "🇩🇪",
    history: "Germany has been a cradle of thinkers, musicians, and inventors — from Beethoven and Einstein to the printing press by Gutenberg.",
    funFact: "Germany's Autobahn has sections with no speed limit — you can drive as fast as you dare!",
    attractions: ["Brandenburg Gate", "Neuschwanstein Castle", "Cologne Cathedral", "Black Forest"],
    accommodation: ["Castle hotels in Bavaria", "Alpine chalets in the Black Forest", "Historic guesthouses in Berlin"],
    nature: ["Black Forest", "Bavarian Alps", "Rhine River Valley", "Saxon Switzerland rock formations"],
    shortDescription: "Explore fairy-tale castles, vibrant cities, and the heart of European culture and innovation.",
    flyoverFacts: [
      "Below is the Black Forest — famous for cuckoo clocks and fairy tales!",
      "You're flying over the Rhine River Valley, lined with medieval castles.",
      "Those orderly fields below are some of Europe's most productive farmland.",
    ],
    region: "Central Europe",
  },
  "Mexico": {
    name: "Mexico",
    flag: "🇲🇽",
    history: "Mexico was home to great ancient civilizations — the Maya, Aztecs, and Olmecs built incredible cities and pyramids centuries before Europeans arrived.",
    funFact: "Mexico gave the world chocolate! The ancient Aztecs drank it as a bitter, spicy beverage.",
    attractions: ["Chichen Itza pyramid", "Cancún beaches", "Mexico City's Zócalo", "Tulum ruins"],
    accommodation: ["Beach resorts in Cancún", "Boutique hotels in San Miguel de Allende", "Eco-lodges in the Yucatán jungle"],
    nature: ["Copper Canyon — deeper than the Grand Canyon", "Monarch butterfly reserves", "Cenotes — sacred underground pools", "Sea of Cortez marine life"],
    shortDescription: "Ancient pyramids, vibrant culture, and stunning beaches — Mexico is a feast for all the senses.",
    flyoverFacts: [
      "Below is the Yucatán Peninsula, dotted with ancient Maya ruins!",
      "You're flying over the Sierra Madre mountains, Mexico's great mountain backbone.",
      "Those turquoise waters below are the Caribbean Sea, famous for coral reefs.",
    ],
    region: "Central America",
  },
  "Thailand": {
    name: "Thailand",
    flag: "🇹🇭",
    history: "Thailand, once called Siam, is the only Southeast Asian country never colonised by Europeans. Its name means 'Land of the Free.'",
    funFact: "Bangkok's full ceremonial name is 168 letters long — the longest city name in the world!",
    attractions: ["Grand Palace in Bangkok", "Phi Phi Islands", "Chiang Mai temples", "Ayutthaya ruins"],
    accommodation: ["Floating bungalows in Khao Sok", "Luxury beach resorts in Phuket", "Boutique hotels in Chiang Mai"],
    nature: ["Khao Sok National Park — ancient rainforest", "Phi Phi Islands marine life", "Erawan waterfall", "Elephant Nature Park"],
    shortDescription: "Golden temples, tropical islands, and the warmest hospitality — discover why they call it the Land of Smiles.",
    flyoverFacts: [
      "Below are the lush jungles of northern Thailand, some of the oldest rainforests in the world!",
      "You're flying over limestone karst islands — Thailand has hundreds of these stunning formations.",
      "Those emerald waters below are the Andaman Sea, home to some of the world's best diving spots.",
    ],
    region: "Southeast Asia",
  },
};

/** Get country info, falling back to a basic entry */
export function getCountryInfo(name: string): CountryInfo {
  return COUNTRY_DATA[name] ?? {
    name,
    flag: "🌍",
    history: `${name} has a rich and fascinating history.`,
    funFact: `${name} is a wonderful destination to explore!`,
    attractions: ["Local landmarks", "Cultural sites"],
    accommodation: ["Hotels and lodges"],
    nature: ["National parks and reserves"],
    shortDescription: `Discover the beauty and culture of ${name}.`,
    flyoverFacts: [`You're flying over ${name} — what a view!`],
    region: "The World",
  };
}
