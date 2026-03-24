import axios from 'axios';

async function testHttp() {
    try {
        const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
            username: 'student1',
            password: 'password123'
        });
        
        console.log("Logged in successfully. Token is:", loginRes.data.token.substring(0, 20) + '...');
        
        try {
            const progressRes = await axios.get('http://localhost:5000/api/standings/my-standing', {
                headers: {
                    Authorization: `Bearer ${loginRes.data.token}`
                }
            });
            console.log("Progress success. Data size:", JSON.stringify(progressRes.data).length);
            console.log("Status:", progressRes.status);
        } catch(e: any) {
            console.error("Progress Request Failed:", e.response?.status, e.response?.data);
        }
    } catch (e: any) {
        console.error("Login Failed:", e.response?.status, e.response?.data);
    }
}

testHttp();
