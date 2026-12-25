/**
   An array of an interface type holding different kinds of objects.
*/
public class PricedDemo
{
   public static void main(String[] args)
   {
      Priced[] cart = { new Book("Java basics", 80.0), new Taxi(6.0) };

      double total = 0;
      for (Priced p : cart)
      {
         System.out.printf("%.2f -> %.2f%n", p.price(), p.priceWithTax());
         total += p.priceWithTax();
      }
      System.out.printf("Total with tax: %.2f%n", total);

      Describable d = new Taxi(6.0);
      System.out.println(d.describe());
      // System.out.println(d.price());    // Error: Describable has no price method
   }
}
