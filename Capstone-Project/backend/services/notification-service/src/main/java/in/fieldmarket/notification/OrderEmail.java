package in.fieldmarket.notification;

import static in.fieldmarket.shared.Contracts.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Locale;

final class OrderEmail {
  private OrderEmail() {}

  static String format(Profile person,OrderView order,String title,String message) {
    boolean farmer="FARMER".equals(person.role());
    String next=switch(title) {
      case "New farm order" -> "Sign in to your farmer workspace to review the order and update its progress as you prepare and dispatch the items.";
      case "Order confirmed" -> "Your payment has been confirmed. You can follow the progress of your items in My Orders.";
      case "Your order is being packed" -> "Your items are being prepared. We will send another update when their status changes.";
      case "Your order is on the way" -> "Your items have been dispatched. Open My Orders to see the latest delivery status.";
      case "Your order has been delivered" -> "Please check your items. You can review the completed delivery in My Orders.";
      case "Your items have been delivered" -> "Some items have been delivered. Check My Orders for the progress of the remaining items.";
      default -> "Sign in to Fieldmarket and open My Orders to see the latest details.";
    };
    StringBuilder body=new StringBuilder();
    body.append("Hello ").append(person.name()).append(",\n\n");
    body.append(message).append("\n\n");
    body.append("ORDER DETAILS\n");
    body.append("Order number: ").append(order.id()).append('\n');
    body.append("Current status: ").append((order.status()==null?"Unknown":order.status()).toLowerCase(Locale.ROOT).replace('_',' ')).append('\n');
    body.append("Payment status: ").append(order.paymentStatus()).append("\n\n");
    body.append(farmer?"YOUR ITEMS\n":"ITEMS ORDERED\n");
    for(OrderLine line:order.items())
      body.append("• ").append(line.product_name()).append(" × ").append(line.quantity())
          .append("  —  ").append(money(line.line_total())).append('\n');
    body.append(farmer?"Farm subtotal: ":"Order total: ").append(money(order.total())).append("\n\n");
    body.append("WHAT HAPPENS NEXT\n").append(next).append("\n\n");
    body.append("Thank you,\nThe Fieldmarket team\n\nThis is an automated order update.");
    return body.toString();
  }

  private static String money(BigDecimal value) {
    return "₹"+value.setScale(2,RoundingMode.HALF_UP).toPlainString();
  }
}
