/**
   A checked exception: thrown when an amount of money is negative.
*/
public class NegativeAmountException extends Exception   // Checked
{
   public NegativeAmountException(double amount)
   {
      super("Negative amount: " + amount);                 // The message
   }
}
