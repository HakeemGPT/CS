using UnityEngine;

// Build step 14: a platform that falls a moment after the player lands on it, then disappears.
// Attach this script to the platform. It needs a Rigidbody 2D (Body Type: Kinematic) and a Box Collider 2D.
// The file must be called FallingPlatform.cs.
public class FallingPlatform : MonoBehaviour
{
    private Rigidbody2D rb;
    private bool triggered;          // so the countdown starts only once

    void Start()
    {
        rb = GetComponent<Rigidbody2D>();
    }

    void OnCollisionEnter2D(Collision2D col)
    {
        if (col.gameObject.name == "Player" && !triggered)
        {
            triggered = true;
            Invoke("DropPlatform", 1f);   // fall after one second
            Destroy(gameObject, 3f);      // remove the platform after three seconds
        }
    }

    void DropPlatform()
    {
        rb.bodyType = RigidbodyType2D.Dynamic;   // gravity now pulls it down
    }
}
