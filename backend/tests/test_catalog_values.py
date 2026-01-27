def test_catalog_values(client):
    res = client.get("/catalog/values")
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data, list)
    assert len(data) >= 1

    first = data[0]
    assert "label" in first
    assert ("slug" in first) or ("key" in first)
