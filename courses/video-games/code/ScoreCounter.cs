using UnityEngine;
using UnityEngine.UI;

// Build step 15: put this on the Player. It counts coins (objects tagged "Coins")
// and shows the score in a UI Text.
public class ScoreCounter : MonoBehaviour
{
    public Text scoreText;     // drag the ScoreText object here
    private int score;

    void Start()
    {
        score = 0;
        scoreText.text = "Score: " + score;
    }

    // Called when the player's collider enters a trigger, such as a coin.
    private void OnTriggerEnter2D(Collider2D other)
    {
        if (other.CompareTag("Coins"))
        {
            other.enabled = false;          // a coin can only be collected once
            score += 1;
            scoreText.text = "Score: " + score;
            Destroy(other.gameObject);      // remove the coin from the level
        }
    }
}
