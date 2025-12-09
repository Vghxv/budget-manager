package cz.cvut.fit.expensetracker.entity;

public enum UserRole {
    ADMINISTRATOR(0),
    DEVELOPER(1),
    USER(2);

    private final int value;

    UserRole(int value) {
        this.value = value;
    }

    public int getValue() {
        return value;
    }

    public static UserRole fromValue(int value) {
        for (UserRole role : UserRole.values()) {
            if (role.value == value) {
                return role;
            }
        }
        throw new IllegalArgumentException("Invalid role value: " + value);
    }
}

