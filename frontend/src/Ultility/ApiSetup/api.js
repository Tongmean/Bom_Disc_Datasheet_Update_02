import axios from 'axios';
// export const baseURLclient = 'http://localhost:3001';
// export const baseURL = 'http://localhost:3031';
// //VM1
// export const baseURLclient = 'http://192.168.4.239:3001';
export const baseURL = 'http://192.168.4.239:3031';
// //VM2
export const baseURLclient = 'http://192.168.4.242:3001';
// export const baseURL = 'http://192.168.4.242:3031';
// //Laptop
// export const baseURLclient = 'http://192.168.5.92:3001';
// export const baseURL = 'http://192.168.5.92:3031';

export const baseURLdrawing = `${baseURL}/Assets/Drawing`;
export const baseURLdrawingspecific = `${baseURL}/Assets/Drawingspecific`;
export const baseURLproductspec = `${baseURL}/Assets/Productspec`;
export const baseURLshim = `${baseURL}/Assets/Shim`;
export const baseURLpackage = `${baseURL}/Assets/Package`;
export const baseURLDatasheet = `${baseURL}/Assets/Datasheet`;
export const baseURLMaterial = `${baseURL}/Assets/Material`;
// Create a base Axios instance with default configurations
const apiClient = axios.create({
  baseURL: `${baseURL}/api`, // Replace with your API's base URL
  // timeout: 10000, // Set a default timeout for requests
  headers: {
    'Content-Type': 'application/json', // Set default Content-Type for requests
  },
});

apiClient.interceptors.request.use(
    (config) => {
      const user = JSON.parse(localStorage.getItem('user')); // Parse user object from localStorage
      if (user?.token && !config.url.includes('/user/login')) {
        // Add Authorization header only if the request is NOT for login
        config.headers.Authorization = `Bearer ${user.token}`;
      }
      if (user?.email) {
        config.headers['x-user-email'] = user.email; // ✅ Add this line
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
);
  


export default apiClient;
