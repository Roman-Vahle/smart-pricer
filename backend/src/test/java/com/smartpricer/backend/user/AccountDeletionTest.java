package com.smartpricer.backend.user;

import com.smartpricer.backend.exception.InvalidPasswordException;
import com.smartpricer.backend.priceAlert.PriceAlertRepository;
import com.smartpricer.backend.wishlist.WishlistRepository;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AccountDeletionTest {
    private final UserRepository users = mock(UserRepository.class);
    private final WishlistRepository wishlists = mock(WishlistRepository.class);
    private final PriceAlertRepository alerts = mock(PriceAlertRepository.class);
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(4);
    private final UserService service = new UserService(users, encoder, alerts, wishlists);

    private User fixture() {
        User user = new User("Test", "test@example.com", encoder.encode("test-password"));
        when(users.findById(13L)).thenReturn(Optional.of(user));
        return user;
    }

    @Test
    void wrongPasswordLeavesAccountAndRelatedDataUntouched() {
        fixture();
        assertThrows(InvalidPasswordException.class,
                () -> service.deleteAccount(13L, "wrong-password"));
        verify(users).findById(13L);
        verifyNoMoreInteractions(users);
        verifyNoInteractions(alerts, wishlists);
    }

    @Test
    void correctPasswordDeletesAuthenticatedAccount() {
        User user = fixture();
        assertTrue(service.deleteAccount(13L, "test-password"));
        verify(alerts).findAllByUserUserId(13L);
        verify(wishlists).findAllByUserUserId(13L);
        verify(users).delete(user);
    }

    @Test
    void missingAccountSkipsCleanup() {
        when(users.findById(13L)).thenReturn(Optional.empty());
        assertFalse(service.deleteAccount(13L, "test-password"));
        verifyNoInteractions(alerts, wishlists);
    }
}
