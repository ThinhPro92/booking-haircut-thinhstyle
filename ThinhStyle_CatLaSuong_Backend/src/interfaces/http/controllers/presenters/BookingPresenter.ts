import { toBookingResponse } from "../../../../domain/entities/Booking";
import { BookingProps } from "../../../../domain/entities/types";
import { toBookingLogResponse } from "../../../../domain/entities/BookingLog";
import { BookingLogProps } from "../../../../domain/entities/types";

export class BookingPresenter {
  static formatBookingResponse(booking: BookingProps) {
    return toBookingResponse(booking);
  }

  static formatBookingsResponse(bookings: BookingProps[]) {
    return bookings.map(toBookingResponse);
  }

  static formatBookingLogsResponse(logs: BookingLogProps[]) {
    return logs.map(toBookingLogResponse);
  }

  static formatCreateBookingResponse(
    booking: BookingProps,
    qrCodeBase64: string,
  ) {
    return {
      success: true,
      data: this.formatBookingResponse(booking),
      qrCode: qrCodeBase64,
    };
  }

  static formatBookingWithPaginationResponse(
    bookings: BookingProps[],
    total: number,
    skip: number,
  ) {
    return {
      success: true,
      data: this.formatBookingsResponse(bookings),
      total,
      limit: bookings.length,
      skip,
    };
  }

  static formatBookingServiceResponse(
    services: Array<{ id: string; name: string; price: number }>,
  ) {
    return {
      success: true,
      data: services.filter((s) => s !== null),
    };
  }

  static formatQRCodeResponse(qrUrl: string) {
    return {
      success: true,
      qrCode: qrUrl,
    };
  }

  static formatAvailableSlotsResponse(slots: any) {
    return {
      success: true,
      data: slots,
    };
  }

  static formatBookingLogsWithResponse(logs: BookingLogProps[]) {
    return {
      success: true,
      data: this.formatBookingLogsResponse(logs),
    };
  }

  static formatSuccessMessage(message: string, data: BookingProps) {
    return {
      success: true,
      message,
      data: this.formatBookingResponse(data),
    };
  }
}
