/**
   A director is a manager who also earns a yearly bonus.
   Chain: Director extends Manager, Manager extends Employee,
   and Employee extends Object.
*/
public class Director extends Manager
{
   private double bonus;                       // Yearly bonus

   public void setBonus(double b)
   {
      bonus = b;
   }

   @Override
   public double annualPay()
   {
      return super.annualPay() + bonus;        // Employee's version, plus the bonus
   }
}
