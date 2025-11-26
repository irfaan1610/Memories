package com.example.memories;

// Response DTO for authentication
public class AuthResponse {

    private Long userId;
    private String email;
    private String fullName;
    private String message;
    private boolean success;

    public AuthResponse(Long userId, String email, String fullName, String message, boolean success) {
        this.userId = userId;
        this.email = email;
        this.fullName = fullName;
        this.message = message;
        this.success = success;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }
}
