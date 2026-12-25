/**
   A savings account must always keep a minimum balance.
*/
public class SavingsAccount extends Account
{
   private double minimum;

   public SavingsAccount(String owner, double balance, double minimum)
   {
      super(owner, balance);                  // Must come first
      this.minimum = minimum;
      System.out.println("SavingsAccount constructor");
   }

   @Override
   public boolean withdraw(double amount)     // Overrides Account's version
   {
      if (getBalance() - amount < minimum)
         return false;
      return super.withdraw(amount);          // Account's version does the work
   }

   /** Overloads deposit: same name, different parameters. */
   public void deposit(double amount, String note)
   {
      deposit(amount);
      System.out.println("Deposit note: " + note);
   }

   @Override
   public String toString()
   {
      return super.toString() + " (minimum " + minimum + ")";
   }
}
