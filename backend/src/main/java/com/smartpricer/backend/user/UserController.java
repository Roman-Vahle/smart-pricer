package com.smartpricer.backend.user;


import com.smartpricer.backend.security.AuthCookieService;
import com.smartpricer.backend.security.JwtService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import java.util.Optional;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final JwtService jwtService;
    private final AuthCookieService authCookieService;

    public UserController(UserService userService, JwtService jwtService, AuthCookieService authCookieService) {
        this.userService = userService;
        this.jwtService = jwtService;
        this.authCookieService = authCookieService;
    }

    @GetMapping("/me")
    public ResponseEntity <UserDTO> getCurrentUser(@AuthenticationPrincipal Jwt jwt){

        Long authenticatedUserId = Long.valueOf(jwt.getSubject());
        Optional <User> user = userService.getUserById(authenticatedUserId);

        if (user.isPresent()){
            return ResponseEntity.ok(new UserDTO(user.get()));
        }

        return ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<UserDTO> createUser(@Valid @RequestBody CreateUserRequest request) {

        try {
            User createdUser = userService.createUser(request);
            UserDTO userDTO = new UserDTO(createdUser);
            return ResponseEntity.status(HttpStatus.CREATED).body(userDTO);
        }

        catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }

    }

    @DeleteMapping("/me")
    public ResponseEntity<Void> deleteAccount(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody DeleteAccountRequest request) {

        Long authenticatedUserId = Long.valueOf(jwt.getSubject());

        boolean deleted = userService.deleteAccount(authenticatedUserId, request.getCurrentPassword());

        if (deleted) {
            return ResponseEntity.noContent()
                    .header(HttpHeaders.SET_COOKIE,
                            authCookieService.clearAuthCookie().toString())
                    .build();
        }

        return ResponseEntity.notFound().build();

    }

    @PutMapping("/me")
    public ResponseEntity<UserDTO> updateUser(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody UpdateUserRequest request) {

        Long authenticatedUserId = Long.valueOf(jwt.getSubject());

        Optional<User> user = userService.updateUser(authenticatedUserId, request);

        if (user.isPresent()){
           return ResponseEntity.ok(new UserDTO(user.get()));
        }

        return ResponseEntity.notFound().build();

    }

    @PutMapping("/me/password")
    public ResponseEntity<Void> changePassword(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody ChangePasswordRequest request) {

        Long authenticatedUserId = Long.valueOf(jwt.getSubject());

        userService.changePassword(authenticatedUserId, request);

        return ResponseEntity.noContent().build();

    }

    @PostMapping("/login")
    public ResponseEntity<UserDTO> loginUser(@Valid @RequestBody LoginRequest loginRequest) {

        Optional<User> user = userService.loginUser(loginRequest);

        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        User authenticatedUser = user.get();

        String token = jwtService.generateToken(authenticatedUser);

        ResponseCookie cookie = authCookieService.createAuthCookie(token);

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(new UserDTO(authenticatedUser));

    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logoutUser() {

        ResponseCookie cookie = authCookieService.clearAuthCookie();

        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .build();
    }

}
