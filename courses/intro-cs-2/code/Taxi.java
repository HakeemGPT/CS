/**
   A taxi ride: a fixed charge plus a charge per kilometre.
*/
public class Taxi implements Priced, Describable      // Two interfaces
{
   private double km;

   public Taxi(double km)
   {
      this.km = km;
   }

   @Override
   public double price()
   {
      return 5.0 + 2.5 * km;
   }

   @Override
   public String describe()
   {
      return "Taxi ride of " + km + " km";
   }
}
