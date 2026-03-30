exports.checkvalidation = function (data) {
    const { name, username, password, phone } = data;
    
    // Name Validation
    if (!name || name.trim().length < 2) {
        return { status: "400", message: 'Full name is required (min 2 characters)' };
    }

    // Email Validation
    if (!username) {
        return { status: "400", message: 'Email address is required' };
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(username)) {
        return { status: "400", message: 'Wrong Email Format' };
    }

    // Password Validation
    if (!password || password.length < 6) {
        return { status: "400", message: 'Password must be at least 6 characters long' };
    }

    // Phone Number Validation 
    if (!phone) {
        return { status: "400", message: 'Phone number is required' };
    }
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(phone)) {
        return { status: "400", message: 'Invalid phone number. Please enter a 10-digit phone number' };
    }

    return { status: "200", message: 'Success' };
};