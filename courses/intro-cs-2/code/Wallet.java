/**
   A wallet that refuses bad amounts by throwing exceptions.
*/
public class Wallet
{
   private double balance;

   /**
      Constructor
      @param start The starting balance.
      @exception NegativeAmountException When start is negative.
   */
   public Wallet(double start) throws NegativeAmountException
   {
      if (start < 0)
         throw new NegativeAmountException(start);
      balance = start;
   }

   /**
      Takes money out of the wallet.
      @param amount The amount to spend.
      @exception IllegalArgumentException When amount is more than the balance.
   */
   public void spend(double amount)
   {
      if (amount > balance)
         throw new IllegalArgumentException("Only " + balance + " left");
      balance -= amount;
   }

   public double getBalance()
   {
      return balance;
   }
}
