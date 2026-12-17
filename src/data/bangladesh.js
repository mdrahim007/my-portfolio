// Simplified geography for the dot map. [lon, lat] pairs, clockwise from the
// northern tip (Banglabandha). Accurate enough for a stylised dot rendering,
// not for navigation.
export const OUTLINE = [
  [88.43, 26.63], [88.55, 26.48], [88.75, 26.3], [88.95, 26.25], [89.05, 26.4],
  [89.35, 26.3], [89.65, 26.18], [89.85, 25.95], [89.88, 25.6], [89.85, 25.3],
  [90.2, 25.2], [90.7, 25.17], [91.2, 25.18], [91.7, 25.15], [92.1, 25.15],
  [92.48, 24.9], [92.25, 24.55], [92.05, 24.3], [91.8, 24.15], [91.55, 24.1],
  [91.35, 24.1], [91.25, 23.85], [91.2, 23.5], [91.35, 23.25], [91.45, 23.1],
  [91.62, 23.15], [91.75, 23.0], [91.95, 23.35], [92.25, 23.55], [92.4, 23.2],
  [92.6, 22.8], [92.6, 22.2], [92.65, 21.6], [92.45, 21.25], [92.32, 20.95],
  [92.28, 20.75], [92.15, 21.0], [92.02, 21.25], [91.92, 21.5], [91.88, 21.75],
  [91.8, 22.1], [91.7, 22.4], [91.58, 22.65], [91.45, 22.8], [91.15, 22.55],
  [91.1, 22.15], [90.85, 21.95], [90.55, 21.9], [90.25, 21.82], [89.9, 21.8],
  [89.5, 21.7], [89.1, 21.65], [89.05, 22.0], [88.95, 22.6], [88.92, 23.15],
  [88.75, 23.45], [88.55, 23.8], [88.75, 24.2], [88.45, 24.35], [88.15, 24.6],
  [88.1, 24.8], [88.3, 24.95], [88.5, 25.1], [88.8, 25.15], [89.0, 25.28],
  [88.75, 25.45], [88.45, 25.6], [88.25, 25.85], [88.2, 26.1], [88.25, 26.4],
];

// The 64 districts, by their headquarters.
export const DISTRICTS = [
  // Dhaka
  ['Dhaka', 23.81, 90.41], ['Gazipur', 24.0, 90.42], ['Narayanganj', 23.62, 90.5],
  ['Narsingdi', 23.92, 90.72], ['Munshiganj', 23.54, 90.53], ['Manikganj', 23.86, 90.0],
  ['Tangail', 24.25, 89.92], ['Kishoreganj', 24.44, 90.78], ['Faridpur', 23.61, 89.84],
  ['Rajbari', 23.76, 89.64], ['Gopalganj', 23.01, 89.83], ['Madaripur', 23.17, 90.19],
  ['Shariatpur', 23.21, 90.35],
  // Mymensingh
  ['Mymensingh', 24.75, 90.41], ['Jamalpur', 24.92, 89.95], ['Sherpur', 25.02, 90.02],
  ['Netrokona', 24.88, 90.73],
  // Chattogram
  ['Chattogram', 22.36, 91.78], ["Cox's Bazar", 21.45, 91.98], ['Bandarban', 22.19, 92.22],
  ['Rangamati', 22.65, 92.17], ['Khagrachhari', 23.12, 91.98], ['Feni', 23.01, 91.4],
  ['Noakhali', 22.87, 91.1], ['Lakshmipur', 22.94, 90.84], ['Chandpur', 23.23, 90.67],
  ['Cumilla', 23.46, 91.18], ['Brahmanbaria', 23.96, 91.11],
  // Sylhet
  ['Sylhet', 24.9, 91.87], ['Moulvibazar', 24.48, 91.78], ['Habiganj', 24.38, 91.42],
  ['Sunamganj', 25.07, 91.4],
  // Rajshahi
  ['Rajshahi', 24.37, 88.6], ['Chapai Nawabganj', 24.6, 88.27], ['Naogaon', 24.8, 88.94],
  ['Natore', 24.42, 89.0], ['Pabna', 24.01, 89.24], ['Sirajganj', 24.45, 89.7],
  ['Bogura', 24.85, 89.37], ['Joypurhat', 25.1, 89.02],
  // Rangpur
  ['Rangpur', 25.74, 89.25], ['Dinajpur', 25.63, 88.64], ['Thakurgaon', 26.03, 88.46],
  ['Panchagarh', 26.33, 88.56], ['Nilphamari', 25.93, 88.86], ['Lalmonirhat', 25.92, 89.45],
  ['Kurigram', 25.81, 89.64], ['Gaibandha', 25.33, 89.53],
  // Khulna
  ['Khulna', 22.82, 89.55], ['Bagerhat', 22.65, 89.79], ['Satkhira', 22.72, 89.07],
  ['Jashore', 23.17, 89.21], ['Narail', 23.17, 89.51], ['Magura', 23.49, 89.42],
  ['Jhenaidah', 23.54, 89.17], ['Chuadanga', 23.64, 88.84], ['Meherpur', 23.76, 88.63],
  ['Kushtia', 23.9, 89.12],
  // Barishal
  ['Barishal', 22.7, 90.37], ['Bhola', 22.69, 90.65], ['Patuakhali', 22.36, 90.33],
  ['Barguna', 22.15, 90.12], ['Pirojpur', 22.58, 89.97], ['Jhalokati', 22.64, 90.2],
].map(([name, lat, lon]) => ({ name, lat, lon }));

export const DHAKA = DISTRICTS.findIndex((d) => d.name === 'Dhaka');
export const KURIGRAM = DISTRICTS.findIndex((d) => d.name === 'Kurigram');

// Map extent, with a little room around the outline.
export const BOUNDS = { lon0: 87.95, lon1: 92.8, lat0: 20.55, lat1: 26.75 };
