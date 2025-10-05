const axios = require('axios');

async function testLogin() {
  try {
    console.log('Testing login API...');
    
    // Test login
    const loginResponse = await axios.post('http://localhost:5001/api/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });
    
    console.log('Login successful:');
    console.log('Status:', loginResponse.status);
    console.log('Data:', loginResponse.data);
    
    // Test with token
    if (loginResponse.data.token) {
      console.log('\nTesting authenticated request...');
      const userResponse = await axios.get('http://localhost:5001/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${loginResponse.data.token}`
        }
      });
      
      console.log('User data retrieved:');
      console.log('Status:', userResponse.status);
      console.log('Data:', userResponse.data);
    }
    
  } catch (error) {
    console.error('API test failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error('Error:', error.message);
    }
  }
}

testLogin();