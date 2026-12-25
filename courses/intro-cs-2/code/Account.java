/**
   A bank account with an owner and a balance.
*/
public class Account
{
   private String owner;
   private double balance;

   public Account(String owner, double balance)
   {
      this.owner = owner;
      this.balance = balance;
      System.out.println("Account constructor");
   }

   public void deposit(double amount)
   {
      balance += amount;
   }

   /** Withdraws amount if the balance allows it; returns true if it did. */
   public boolean withdraw(double amount)
   {
      if (amount > balance)
         return false;
      balance -= amount;
      return true;
   }

   public double getBalance()
   {
      return balance;
   }

   /** final: no subclass may override this method. */
   public final String getOwner()
   {
      return owner;
   }

   @Override
   public String toString()
   {
      return owner + ": " + balance;
   }
}
