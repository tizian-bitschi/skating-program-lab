use axum::{
    body::Body,
    http::{Request, StatusCode},
};
use http_body_util::BodyExt;
use serde_json::{json, Value};
use tower::ServiceExt;

async fn pattern(body: Value) -> (StatusCode, Value) {
    let response = skating_planning_service::app()
        .oneshot(
            Request::post("/api/v1/step-patterns")
                .header("content-type", "application/json")
                .body(Body::from(body.to_string()))
                .unwrap(),
        )
        .await
        .unwrap();
    let status = response.status();
    let bytes = response.into_body().collect().await.unwrap().to_bytes();
    (status, serde_json::from_slice(&bytes).unwrap_or_default())
}

#[tokio::test]
async fn mohawk_switches_sides_then_returns_to_start() {
    let request =
        json!({"start":"LFO","length":1,"alternate":true,"allowed":["Mohawk"],"required":[]});
    let (status, result) = pattern(request).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(
        result,
        json!({"steps":["Mohawk"],"states":["LFO","RBO"],"repeat":["RBO","LFO"]})
    );
}

#[tokio::test]
async fn required_steps_fit_exact_length_or_report_no_pattern() {
    let mut request = json!({"start":"RBI","length":4,"alternate":false,"allowed":["Rocker","Loop"],"required":["Rocker","Loop"]});
    let (status, result) = pattern(request.clone()).await;
    assert_eq!(status, StatusCode::OK);
    let steps = result["steps"].as_array().unwrap();
    assert_eq!(steps.len(), 4);
    assert_eq!(steps.iter().filter(|s| *s == "Rocker").count(), 2);
    assert_eq!(steps.iter().filter(|s| *s == "Loop").count(), 2);
    assert_eq!(result["states"][4], "RBI");
    request["alternate"] = json!(true);
    assert_eq!(pattern(request.clone()).await.1["code"], "noPattern");
    for value in [
        json!([]),
        json!(["CrossRoll"]),
        json!(["Rocker"]),
        json!(["Loop", "Loop"]),
    ] {
        request["allowed"] = value;
        assert_eq!(pattern(request.clone()).await.1["code"], "invalidPattern");
    }
}
