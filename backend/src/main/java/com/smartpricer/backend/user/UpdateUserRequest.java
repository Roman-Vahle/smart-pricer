package com.smartpricer.backend.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class UpdateUserRequest {

    @NotBlank @Size(max = 50)
    private String userName;

    @NotBlank @Email @Size(max = 254)
    private String userEmail;

    public UpdateUserRequest(){}

    public UpdateUserRequest(String userName, String userEmail){
        this.userEmail = userEmail;
        this.userName = userName;
    }

    public String getUserName(){
        return userName;
    }
    public void setUserName(String userName){
        this.userName = userName;
    }

    public String getUserEmail(){
        return userEmail;
    }
    public void setUserEmail(String userEmail){
        this.userEmail = userEmail;
    }

}
