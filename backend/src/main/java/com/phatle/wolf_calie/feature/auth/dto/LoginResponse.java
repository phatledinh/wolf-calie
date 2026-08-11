package com.phatle.wolf_calie.feature.auth.dto;

public record LoginResponse(
        String accessToken,
        String refreshToken
) {
}
