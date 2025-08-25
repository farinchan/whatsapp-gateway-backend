const { authService, emailService } = require('../services');
const { sendSuccess, sendError, sendCreated } = require('../utils');

class AuthController {
    async register(req, res, next) {
        try {
            const user = await authService.register(req.body);
            
            // Send welcome email in background (don't wait for it)
            emailService.sendWelcomeEmail(user).catch(error => {
                console.error('Failed to send welcome email:', error);
            });
            
            sendCreated(res, 'User registered successfully', user);
        } catch (error) {
            next(error);
        }
    }

    async login(req, res, next) {
        try {
            const result = await authService.login(req.body);
            sendSuccess(res, 'Login successful', result);
        } catch (error) {
            next(error);
        }
    }

    async refreshToken(req, res, next) {
        try {
            const result = await authService.refreshToken(req.user.user_id);
            sendSuccess(res, 'Token refreshed successfully', result);
        } catch (error) {
            next(error);
        }
    }

    async logout(req, res, next) {
        try {
            // In a real-world scenario, you might want to blacklist the token
            sendSuccess(res, 'Logout successful');
        } catch (error) {
            next(error);
        }
    }

    async forgotPassword(req, res, next) {
        try {
            const { email } = req.body;
            const result = await authService.forgotPassword(email);
            
            // Send password reset email
            if (result.user && result.resetToken) {
                emailService.sendPasswordResetEmail(result.user, result.resetToken).catch(error => {
                    console.error('Failed to send password reset email:', error);
                });
            }
            
            sendSuccess(res, 'Password reset email sent successfully');
        } catch (error) {
            next(error);
        }
    }

    async resetPassword(req, res, next) {
        try {
            const result = await authService.resetPassword(req.body);
            sendSuccess(res, 'Password reset successfully', result);
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AuthController();
