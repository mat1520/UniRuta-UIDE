/**
 * Security Utility Functions for Data Sanitization
 */

export const sanitizeInput = (input) => {
    if (typeof input !== 'string') return input;
    // Replace characters that could be used in XSS or HTML injection
    return input.replace(/[&<>"']/g, function (m) {
        switch (m) {
            case '&':
                return '&amp;';
            case '<':
                return '&lt;';
            case '>':
                return '&gt;';
            case '"':
                return '&quot;';
            case "'":
                return '&#039;';
            default:
                return m;
        }
    });
};

// Validates that names only contain letters, spaces, and safe characters
export const isValidName = (name) => {
    const re = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s\.-]+$/;
    return re.test(name);
};

// Removes everything except numbers and +, used for phone numbers
export const sanitizePhone = (phone) => {
    return phone.replace(/[^\d+]/g, '');
};

// Validates a strong password
export const validateStrongPassword = (password) => {
    // Al menos 1 mayúscula, 1 minúscula, 1 número y longitud 8
    const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return re.test(password);
};
