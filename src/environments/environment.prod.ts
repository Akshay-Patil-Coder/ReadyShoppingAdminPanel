import packageInfo from '../../package.json';

export const environment = {
  appVersion: packageInfo.version,
  production: false,
  // apiUrl: 'https://mock-data-api-nextjs.vercel.app'

  // apiUrl: 'http://localhost:5296/api/v1/',
  apiUrl: 'https://shopapi.readytechnologies.in/api/v1'


};
