/**
   Catching the exceptions that Wallet throws.
*/
public class WalletDemo
{
   public static void main(String[] args)
   {
      try
      {
         Wallet w = new Wallet(50.0);
         w.spend(20.0);
         System.out.println(w.getBalance());
         w.spend(40.0);                           // Throws
         System.out.println("Not printed");
      }
      catch (NegativeAmountException e)          // Must be handled
      {
         System.out.println(e.getMessage());
      }
      catch (IllegalArgumentException e)
      {
         System.out.println("Refused: " + e.getMessage());
      }

      try
      {
         Wallet bad = new Wallet(-5.0);
         System.out.println("Not printed either");
      }
      catch (NegativeAmountException e)
      {
         System.out.println(e.getMessage());
      }
   }
}
