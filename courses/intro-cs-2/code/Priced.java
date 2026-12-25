/**
   Anything that has a price.
*/
public interface Priced
{
   double TAX_RATE = 0.10;              // Automatically public, static and final

   double price();                      // Automatically public and abstract

   /** A default method has a body; classes may override it. */
   default double priceWithTax()
   {
      return price() * (1 + TAX_RATE);
   }
}
