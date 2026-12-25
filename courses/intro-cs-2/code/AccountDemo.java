/**
   Shows constructor order, overriding and overloading.
*/
public class AccountDemo
{
   public static void main(String[] args)
   {
      SavingsAccount omar = new SavingsAccount("Omar", 500.0, 100.0);
      System.out.println(omar.withdraw(450.0));   // Would leave 50.0
      System.out.println(omar.withdraw(300.0));   // Leaves 200.0
      omar.deposit(50.0, "gift");
      System.out.println(omar);

      Account sara = new Account("Sara", 80.0);
      System.out.println(sara.withdraw(60.0));    // No minimum here
   }
}
