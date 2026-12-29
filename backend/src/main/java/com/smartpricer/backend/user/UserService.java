package com.smartpricer.backend.user;

import com.smartpricer.backend.exception.InvalidPasswordException;
import com.smartpricer.backend.exception.ResourceConflictException;
import com.smartpricer.backend.exception.ResourceNotFoundException;
import com.smartpricer.backend.priceAlert.PriceAlert;
import com.smartpricer.backend.priceAlert.PriceAlertRepository;
import com.smartpricer.backend.wishlist.Wishlist;
import com.smartpricer.backend.wishlist.WishlistRepository;
import jakarta.transaction.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final PriceAlertRepository priceAlertRepository;
    private final WishlistRepository wishlistRepository;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder, PriceAlertRepository priceAlertRepository, WishlistRepository wishlistRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.priceAlertRepository = priceAlertRepository;
        this.wishlistRepository = wishlistRepository;
    }

    public User createUser(CreateUserRequest request) {

        if (userRepository.existsByUserEmail(request.getUserEmail())) {
            throw new IllegalArgumentException("Email already exist.");
        }

        String hashedPassword = passwordEncoder.encode(request.getUserPassword());

        User user = new User(request.getUserName(), request.getUserEmail(), hashedPassword);

        return userRepository.save(user);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    @Transactional
    public boolean deleteAccount(Long authenticatedUserId, String currentPassword) {

        Optional<User> user = userRepository.findById(authenticatedUserId);
        if (user.isEmpty()) {
            return false;
        }

        if (!passwordEncoder.matches(currentPassword, user.get().getUserPassword())) {
            throw new InvalidPasswordException("Incorrect current password.");
        }

        List<PriceAlert> priceAlerts = priceAlertRepository.findAllByUserUserId(authenticatedUserId);

        priceAlertRepository.deleteAll(priceAlerts);

        List<Wishlist>  wishlists = wishlistRepository.findAllByUserUserId(authenticatedUserId);

        wishlistRepository.deleteAll(wishlists);

        userRepository.delete(user.get());

        return true;
    }

    @Transactional
    public Optional<User> updateUser(Long authenticatedUserId, UpdateUserRequest request) {

        Optional <User> user = userRepository.findById(authenticatedUserId);

        if (user.isEmpty()){
            return Optional.empty();
        }

        if (userRepository.existsByUserEmailAndUserIdNot(request.getUserEmail(), authenticatedUserId)){
            throw new ResourceConflictException("Email already exists.");
        }

        User existingUser = user.get();

        existingUser.setUserEmail(request.getUserEmail());
        existingUser.setUserName(request.getUserName());

        return Optional.of(userRepository.save(existingUser));

    }

    public Optional<User> loginUser(LoginRequest request) {

        Optional <User> optionalUser = userRepository.findByUserEmail(request.getUserEmail());

        if (optionalUser.isPresent()) {

            User user = optionalUser.get();

            if (passwordEncoder.matches(request.getUserPassword(), user.getUserPassword())) {
                return Optional.of(user);
            }

        }

        return Optional.empty();
    }

    @Transactional
    public void changePassword(Long authenticatedUserId, ChangePasswordRequest request) {

        Optional<User>user=userRepository.findById(authenticatedUserId);

        if (user.isEmpty()){
            throw new ResourceNotFoundException("User not found.");
        }

        User existingUser = user.get();

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.get().getUserPassword())){
            throw new InvalidPasswordException("Incorrect current password.");
        }

        if (passwordEncoder.matches(request.getNewPassword(), user.get().getUserPassword())){
            throw new InvalidPasswordException ("Enter a different password");
        }

        String hashedPassword = passwordEncoder.encode(request.getNewPassword());

        existingUser.setUserPassword(hashedPassword);

        userRepository.save(existingUser);

    }

}
