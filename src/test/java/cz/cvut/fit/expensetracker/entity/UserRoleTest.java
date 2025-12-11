package cz.cvut.fit.expensetracker.entity;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class UserRoleTest {

    @Test
    void testEnumValues() {
        UserRole administrator = UserRole.ADMINISTRATOR;
        UserRole developer = UserRole.DEVELOPER;
        UserRole user = UserRole.USER;

        assertNotNull(administrator);
        assertNotNull(developer);
        assertNotNull(user);
        
        UserRole[] values = UserRole.values();
        assertEquals(3, values.length);
        assertTrue(List.of(values).contains(administrator));
        assertTrue(List.of(values).contains(developer));
        assertTrue(List.of(values).contains(user));
    }

    @Test
    void testValueOf() {
        UserRole administrator = UserRole.valueOf("ADMINISTRATOR");
        UserRole developer = UserRole.valueOf("DEVELOPER");
        UserRole user = UserRole.valueOf("USER");

        assertEquals(UserRole.ADMINISTRATOR, administrator);
        assertEquals(UserRole.DEVELOPER, developer);
        assertEquals(UserRole.USER, user);
    }

    @Test
    void testGetValue() {
        assertEquals(0, UserRole.ADMINISTRATOR.getValue());
        assertEquals(1, UserRole.DEVELOPER.getValue());
        assertEquals(2, UserRole.USER.getValue());
    }

    @Test
    void testFromValue() {
        assertEquals(UserRole.ADMINISTRATOR, UserRole.fromValue(0));
        assertEquals(UserRole.DEVELOPER, UserRole.fromValue(1));
        assertEquals(UserRole.USER, UserRole.fromValue(2));
    }

    @Test
    void testFromValueInvalid() {
        assertThrows(IllegalArgumentException.class, () -> UserRole.fromValue(-1));
        assertThrows(IllegalArgumentException.class, () -> UserRole.fromValue(3));
        assertThrows(IllegalArgumentException.class, () -> UserRole.fromValue(100));
    }

    @Test
    void testFromValueAllValidValues() {
        for (int i = 0; i < 3; i++) {
            UserRole role = UserRole.fromValue(i);
            assertNotNull(role);
            assertEquals(i, role.getValue());
        }
    }

    @Test
    void testEnumEquality() {
        UserRole role1 = UserRole.ADMINISTRATOR;
        UserRole role2 = UserRole.ADMINISTRATOR;
        UserRole role3 = UserRole.DEVELOPER;

        assertEquals(role1, role2);
        assertNotEquals(role1, role3);
        assertSame(role1, role2);
    }
}
