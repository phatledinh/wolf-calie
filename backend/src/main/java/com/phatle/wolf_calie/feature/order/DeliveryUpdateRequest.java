package com.phatle.wolf_calie.feature.order;

import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class DeliveryUpdateRequest {

    private String trackingCode;
    
    private String provider;
    
    private BigDecimal actualShippingFee;

    @NotNull(message = "Trạng thái giao hàng không được để trống")
    private DeliveryStatus status;

    public String getTrackingCode() {
        return trackingCode;
    }

    public void setTrackingCode(String trackingCode) {
        this.trackingCode = trackingCode;
    }

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }

    public BigDecimal getActualShippingFee() {
        return actualShippingFee;
    }

    public void setActualShippingFee(BigDecimal actualShippingFee) {
        this.actualShippingFee = actualShippingFee;
    }

    public DeliveryStatus getStatus() {
        return status;
    }

    public void setStatus(DeliveryStatus status) {
        this.status = status;
    }
}
